export const formatMoney = (v, cur = "USD") =>
  `${cur === "USD" ? "$" : ""}${Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${cur === "USD" ? "" : " " + cur}`

export const formatNumber = (v) => Number(v).toLocaleString("en-US")

export const formatDate = (d) => {
  const x = new Date(d)
  const date = x.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
  const time = x.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  return `${date}, ${time}`
}
