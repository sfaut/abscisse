SELECT
  strftime('%Y-%m', sold_at) AS sold_at, -- groups: the column, by period
  sum(cups) AS cups -- measures: the column, computed
FROM orders
GROUP BY 1 -- one row per group
ORDER BY 1
