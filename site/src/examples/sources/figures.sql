-- For SQLite
SELECT strftime('%Y-%m', sold_at) AS sold_at, sum(cups) AS cups
FROM orders
GROUP BY 1
ORDER BY 1
