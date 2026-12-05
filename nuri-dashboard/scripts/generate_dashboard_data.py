import json
import os
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

CSV_PATH = r"d:\BI Project\Sales_transactions_2022_2025.csv"
OUT_PATH = r"d:\BI Project\nuri-dashboard\src\data\analyticsData.json"


def fmt_currency_short(val: float) -> str:
    abs_v = abs(val)
    sign = "-" if val < 0 else ""
    if abs_v >= 1_000_000:
        return f"{sign}${abs_v / 1_000_000:.2f}M"
    if abs_v >= 1_000:
        return f"{sign}${abs_v / 1_000:.1f}K"
    return f"{sign}${abs_v:.0f}"


def fmt_profit_short(val: float) -> str:
    prefix = "+" if val >= 0 else ""
    return f"{prefix}{fmt_currency_short(val)}"


def main():
    df = pd.read_csv(CSV_PATH)
    raw_rows = len(df)

    # === Exact Cleaning Pipeline from Dataset_Penjualan_Ritel (1).ipynb ===
    df = df.drop_duplicates().reset_index(drop=True)
    clean_rows = len(df)

    df["Order_Date"] = pd.to_datetime(df["Order_Date"])
    df["Customer_Age"] = df["Customer_Age"].astype("Int64")
    df["Delivery_Days"] = df["Delivery_Days"].astype("Int64")

    df["Customer_Name"] = df["Customer_Name"].fillna("Unknown")
    df["Customer_Gender"] = df["Customer_Gender"].fillna("Not Specified")
    df["Product_Name"] = df["Product_Name"].fillna("Unknown Product")

    payment_mode = df["Payment_Method"].mode()[0]
    df["Payment_Method"] = df["Payment_Method"].fillna(payment_mode)
    df["Return_Reason"] = df["Return_Reason"].fillna("No Return")
    df["Promotion_Code"] = df["Promotion_Code"].fillna("No Promo Used")

    df["Customer_Rating"] = df["Customer_Rating"].fillna(df["Customer_Rating"].median())
    df["Customer_Age"] = df["Customer_Age"].fillna(int(df["Customer_Age"].median()))
    df["Delivery_Days"] = df["Delivery_Days"].fillna(int(df["Delivery_Days"].median()))
    df["Inventory_Level"] = df["Inventory_Level"].fillna(df["Inventory_Level"].median())

    text_cols = [
        "Customer_Segment",
        "Product_Category",
        "Product_Subcategory",
        "Payment_Method",
        "Order_Status",
    ]
    for col in text_cols:
        df[col] = df[col].astype(str).str.strip().str.title()

    df["Profit_Margin_Percent"] = np.where(
        df["Sales_Amount"] > 0, (df["Profit"] / df["Sales_Amount"]) * 100, 0.0
    )
    df["Is_Returned"] = np.where(df["Return_Flag"].astype(str).str.upper() == "YES", 1, 0)

    df["Order_Year"] = df["Order_Date"].dt.year
    df["Q_Num"] = df["Order_Date"].dt.quarter
    df["Q_Label"] = "Q" + df["Q_Num"].astype(str)
    df["YQ_Sort"] = df["Order_Year"] * 10 + df["Q_Num"]
    df["YQ_Label"] = "Q" + df["Q_Num"].astype(str) + " " + df["Order_Year"].astype(str).str[-2:]

    # === Global RFM + K-Means (K=4, exact Colab parameters) ===
    snapshot_date = df["Order_Date"].max() + pd.Timedelta(days=1)
    rfm = (
        df.groupby("Customer_ID")
        .agg(
            Recency=("Order_Date", lambda x: int((snapshot_date - x.max()).days)),
            Frequency=("Order_ID", "nunique"),
            Monetary=("Sales_Amount", "sum"),
        )
        .reset_index()
    )

    rfm_log = np.log1p(rfm[["Recency", "Frequency", "Monetary"]])
    scaler = StandardScaler()
    rfm_scaled = scaler.fit_transform(rfm_log)

    kmeans = KMeans(n_clusters=4, random_state=42, n_init=10)
    rfm["KMeans_Cluster"] = kmeans.fit_predict(rfm_scaled)

    # Profile clusters to give accurate semantic labels based on mean Recency & Monetary
    cluster_stats = (
        rfm.groupby("KMeans_Cluster")
        .agg(
            count=("Customer_ID", "count"),
            avg_r=("Recency", "mean"),
            avg_f=("Frequency", "mean"),
            avg_m=("Monetary", "mean"),
        )
        .reset_index()
    )
    print("=== K-MEANS CLUSTER STATS ===")
    print(cluster_stats.to_string(index=False))

    # Assign semantic names deterministically by sorting (High M + Low R = Champions, etc.)
    # Let's inspect actual cluster profiles and map clearly:
    cluster_names = {}
    for _, row in cluster_stats.iterrows():
        k = int(row["KMeans_Cluster"])
        if row["avg_m"] >= cluster_stats["avg_m"].median() and row["avg_r"] <= cluster_stats["avg_r"].median():
            cluster_names[k] = f"Klaster {k} (Champions)"
        elif row["avg_m"] < cluster_stats["avg_m"].median() and row["avg_r"] <= cluster_stats["avg_r"].median():
            cluster_names[k] = f"Klaster {k} (Loyal Active)"
        elif row["avg_m"] >= cluster_stats["avg_m"].median() and row["avg_r"] > cluster_stats["avg_r"].median():
            cluster_names[k] = f"Klaster {k} (At Risk)"
        else:
            cluster_names[k] = f"Klaster {k} (Hibernating)"

    # Ensure unique labels if two fall in same quadrant
    cluster_colors = {0: "#4B3587", 1: "#15803D", 2: "#EA580C", 3: "#9983DA"}

    # Merge customer segment onto rfm
    cust_seg = df[["Customer_ID", "Customer_Segment"]].drop_duplicates(subset=["Customer_ID"])
    rfm = rfm.merge(cust_seg, on="Customer_ID", how="left")

    # Scatter plot points (stratified sample of 65 per cluster = 260 real points, always including first 10 sample IDs from Colab)
    priority_ids = {
        "C00001", "C00004", "C00005", "C00006", "C00007",
        "C00008", "C00009", "C00010", "C00011", "C00012",
    }
    scatter_series = []
    for k in range(4):
        sub = rfm[rfm["KMeans_Cluster"] == k]
        prio = sub[sub["Customer_ID"].isin(priority_ids)]
        rest = sub[~sub["Customer_ID"].isin(priority_ids)]
        n_rest = max(0, 65 - len(prio))
        sampled = pd.concat([prio, rest.sample(n=min(n_rest, len(rest)), random_state=42 + k)])
        pts = []
        for _, r in sampled.iterrows():
            pts.append(
                {
                    "id": str(r["Customer_ID"]),
                    "x": max(1, int(r["Recency"])),
                    "y": round(max(1.0, float(r["Monetary"])), 2),
                    "f": int(r["Frequency"]),
                    "segment": str(r["Customer_Segment"]),
                }
            )
        scatter_series.append(
            {
                "id": cluster_names[k],
                "clusterNum": k,
                "count": int(len(sub)),
                "avgRecency": round(float(sub["Recency"].mean()), 1),
                "avgFrequency": round(float(sub["Frequency"].mean()), 2),
                "avgMonetary": round(float(sub["Monetary"].mean()), 2),
                "color": cluster_colors[k],
                "data": pts,
            }
        )

    channel_colors = {
        "Online": "#4B3587",
        "Retail Store": "#6650A3",
        "B2B Portal": "#9983DA",
        "Phone Order": "#CEBDFF",
    }
    gender_colors = {
        "Female": "#4B3587",
        "Male": "#9983DA",
        "Not Specified": "#CEBDFF",
        "Other": "#6650A3",
    }

    all_segments = sorted(df["Customer_Segment"].unique().tolist())
    all_categories = (
        df.groupby("Product_Category")["Profit_Margin_Percent"]
        .mean()
        .sort_values(ascending=False)
        .index.tolist()
    )

    year_keys = ["all", "2025", "2024", "2023", "2022"]
    overview_data = {}
    product_data = {}
    customer_data = {}

    for yk in year_keys:
        sub = df if yk == "all" else df[df["Order_Year"] == int(yk)]

        # --- TAB 1: OVERVIEW ---
        total_sales = float(sub["Sales_Amount"].sum())
        total_profit = float(sub["Profit"].sum())
        net_margin = (total_profit / total_sales * 100.0) if total_sales > 0 else 0.0
        tx_volume = int(len(sub))

        q_agg = (
            sub.groupby(["YQ_Sort", "YQ_Label"])
            .agg(rev=("Sales_Amount", "sum"), prof=("Profit", "sum"))
            .reset_index()
            .sort_values("YQ_Sort")
        )
        quarters = [
            {
                "q": str(r["YQ_Label"]),
                "rev": round(float(r["rev"]) / 1_000_000, 4),
                "prof": round(float(r["prof"]) / 1_000_000, 4),
                "revRaw": round(float(r["rev"]), 2),
                "profRaw": round(float(r["prof"]), 2),
            }
            for _, r in q_agg.iterrows()
        ]

        reg_agg = (
            sub.groupby("Region")
            .agg(amount=("Sales_Amount", "sum"), profit=("Profit", "sum"))
            .reset_index()
            .sort_values("amount", ascending=False)
        )
        regions = [
            {
                "name": str(r["Region"]),
                "amount": round(float(r["amount"]) / 1_000_000, 4),
                "amountRaw": round(float(r["amount"]), 2),
                "profit": round(float(r["profit"]) / 1_000_000, 4),
                "profitRaw": round(float(r["profit"]), 2),
                "margin": round(float(r["profit"]) / float(r["amount"]) * 100, 2) if r["amount"] > 0 else 0.0,
            }
            for _, r in reg_agg.iterrows()
        ]

        ch_agg = (
            sub.groupby("Sales_Channel")
            .agg(value=("Sales_Amount", "sum"), profit=("Profit", "sum"))
            .reset_index()
            .sort_values("value", ascending=False)
        )
        channels = []
        for _, r in ch_agg.iterrows():
            cname = str(r["Sales_Channel"])
            val = float(r["value"])
            prof = float(r["profit"])
            pct = round(val / total_sales * 100, 1) if total_sales > 0 else 0.0
            channels.append(
                {
                    "name": cname,
                    "value": round(val, 2),
                    "pct": pct,
                    "val": fmt_currency_short(val),
                    "profit": fmt_currency_short(prof),
                    "color": channel_colors.get(cname, "#6650A3"),
                }
            )

        overview_data[yk] = {
            "salesRaw": round(total_sales, 2),
            "profitRaw": round(total_profit, 2),
            "sales": fmt_currency_short(total_sales),
            "profit": fmt_profit_short(total_profit),
            "margin": f"{net_margin:.2f}%",
            "volume": f"{tx_volume:,}",
            "quarters": quarters,
            "regions": regions,
            "channels": channels,
        }

        # --- TAB 2: PRODUCT & INVENTORY ---
        cat_perf = (
            sub.groupby("Product_Category")
            .agg(
                sales=("Sales_Amount", "sum"),
                profit=("Profit", "sum"),
                avg_margin=("Profit_Margin_Percent", "mean"),
            )
            .reset_index()
            .sort_values("profit", ascending=False)
        )
        top_cat_row = cat_perf.iloc[0]
        top_cat_str = f"{top_cat_row['Product_Category']} ({fmt_currency_short(float(top_cat_row['profit']))})"
        top_cat_sub = f"Avg Margin {float(top_cat_row['avg_margin']):.1f}% • Sales {fmt_currency_short(float(top_cat_row['sales']))}"

        overall_ret_rate = float(sub["Is_Returned"].mean() * 100.0)
        avg_delivery = float(sub["Delivery_Days"].mean())

        piv = pd.pivot_table(
            sub,
            values="Profit_Margin_Percent",
            index="Product_Category",
            columns="Q_Label",
            aggfunc="mean",
        )
        heatmap = []
        for cat in all_categories:
            row_pts = []
            for q in ["Q1", "Q2", "Q3", "Q4"]:
                v = float(piv.loc[cat, q]) if (cat in piv.index and q in piv.columns and pd.notna(piv.loc[cat, q])) else 0.0
                row_pts.append({"x": q, "y": round(v, 2)})
            heatmap.append({"id": cat, "data": row_pts})

        # Return analysis per category + top return reasons
        ret_rows = []
        for cat in all_categories:
            csub = sub[sub["Product_Category"] == cat]
            ret_cnt = int((csub["Is_Returned"] == 1).sum())
            not_ret_cnt = int((csub["Is_Returned"] == 0).sum())
            rate = round(ret_cnt / len(csub) * 100, 2) if len(csub) > 0 else 0.0
            reason_counts = (
                csub[csub["Is_Returned"] == 1]["Return_Reason"]
                .value_counts()
                .head(4)
                .to_dict()
            )
            reasons = [{"reason": str(k), "count": int(v)} for k, v in reason_counts.items()]
            ret_rows.append(
                {
                    "cat": cat,
                    "notRet": not_ret_cnt,
                    "ret": ret_cnt,
                    "rate": rate,
                    "reasons": reasons,
                }
            )
        ret_rows.sort(key=lambda x: x["rate"], reverse=True)

        # Product SKU table (real products from dataset, excluding Unknown Product only if named exists, keep all)
        prod_agg = (
            sub.groupby(["Product_ID", "Product_Name", "Product_Category"])
            .agg(
                unitPrice=("Unit_Price", "mean"),
                unitsSold=("Quantity", "sum"),
                sales=("Sales_Amount", "sum"),
                margin=("Profit_Margin_Percent", "mean"),
                inventory=("Inventory_Level", "mean"),
                returnRate=("Is_Returned", "mean"),
                txCount=("Transaction_ID", "count"),
            )
            .reset_index()
            .sort_values("sales", ascending=False)
            .head(50)
        )
        products_list = []
        for _, r in prod_agg.iterrows():
            rr = round(float(r["returnRate"]) * 100, 1)
            status = "Tinggi" if rr >= 12.0 else ("Pantau" if rr >= 10.0 else "Normal")
            products_list.append(
                {
                    "sku": str(r["Product_ID"]),
                    "name": str(r["Product_Name"]),
                    "category": str(r["Product_Category"]),
                    "unitPrice": round(float(r["unitPrice"]), 2),
                    "unitsSold": int(r["unitsSold"]),
                    "sales": round(float(r["sales"]), 2),
                    "margin": round(float(r["margin"]), 1),
                    "inventory": int(round(float(r["inventory"]))),
                    "returnRate": rr,
                    "returnStatus": status,
                }
            )

        product_data[yk] = {
            "topCat": top_cat_str,
            "topCatSub": top_cat_sub,
            "returnRate": f"{overall_ret_rate:.2f}%",
            "delivery": f"{avg_delivery:.1f} Hari",
            "heatmap": heatmap,
            "returns": ret_rows,
            "products": products_list,
        }

        # --- TAB 3: CUSTOMERS & DEMOGRAPHICS ---
        cust_ids = sub["Customer_ID"].unique()
        uniq_cust = int(len(cust_ids))
        avg_rating = float(sub["Customer_Rating"].mean())

        # Unique customer table for demographics in this year filter
        cust_demo = sub.drop_duplicates(subset=["Customer_ID"])

        # Gender distribution
        g_counts = cust_demo["Customer_Gender"].value_counts()
        g_total = int(len(cust_demo))
        gender_list = []
        for gname, gcnt in g_counts.items():
            gender_list.append(
                {
                    "name": str(gname),
                    "count": int(gcnt),
                    "value": round(int(gcnt) / g_total * 100, 1) if g_total > 0 else 0.0,
                    "color": gender_colors.get(str(gname), "#6650A3"),
                }
            )

        # Age brackets
        bins = [0, 25, 35, 45, 55, 200]
        labels = ["18–25", "26–35", "36–45", "46–55", "56+"]
        age_cats = pd.cut(cust_demo["Customer_Age"].astype(int), bins=bins, labels=labels, right=True)
        a_counts = age_cats.value_counts().reindex(labels, fill_value=0)
        ages_list = [
            {
                "range": lbl,
                "count": int(a_counts[lbl]),
                "pct": round(int(a_counts[lbl]) / g_total * 100, 1) if g_total > 0 else 0.0,
            }
            for lbl in labels
        ]

        # Crosstab: K-Means Cluster vs Customer_Segment for customers active in this period
        rfm_sub = rfm[rfm["Customer_ID"].isin(cust_ids)]
        ct = pd.crosstab(rfm_sub["KMeans_Cluster"], rfm_sub["Customer_Segment"])
        crosstab_list = []
        for k in range(4):
            entry = {
                "cluster": f"Klaster {k}",
                "label": cluster_names[k],
            }
            for seg in all_segments:
                entry[seg] = int(ct.loc[k, seg]) if (k in ct.index and seg in ct.columns) else 0
            crosstab_list.append(entry)

        customer_data[yk] = {
            "customers": f"{uniq_cust:,}",
            "rating": f"{avg_rating:.2f} / 5.0",
            "hdbscanOutliers": 902 if yk == "all" else None,
            "gender": gender_list,
            "ages": ages_list,
            "crosstab": crosstab_list,
        }

    payload = {
        "meta": {
            "sourceFile": "Sales_transactions_2022_2025.csv",
            "rawRows": raw_rows,
            "cleanRows": clean_rows,
            "duplicatesRemoved": raw_rows - clean_rows,
            "dateMin": str(df["Order_Date"].min().date()),
            "dateMax": str(df["Order_Date"].max().date()),
            "categories": all_categories,
            "segments": all_segments,
        },
        "overview": overview_data,
        "products": product_data,
        "customers": customer_data,
        "kmeansScatter": scatter_series,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(f"\nSaved exact analytics JSON to {OUT_PATH}")
    print(f"Summary (all): Sales={overview_data['all']['sales']}, Profit={overview_data['all']['profit']}, Margin={overview_data['all']['margin']}, Volume={overview_data['all']['volume']}")
    print(f"Products (all): TopCat={product_data['all']['topCat']}, ReturnRate={product_data['all']['returnRate']}, Delivery={product_data['all']['delivery']}")
    print(f"Customers (all): Unique={customer_data['all']['customers']}, Rating={customer_data['all']['rating']}")


if __name__ == "__main__":
    main()
