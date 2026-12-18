---
"com-udawg-admin": minor
---

👥 ADMIN-02: the Users page is the user directory from `GET /v1/admin/users`, the Ledger page is the AdminAuditLog viewer from `GET /v1/admin/audit` (ledger adjustments show as `ledger.adjust` rows with their diff), and the Energy page reads the `udawg_energy_*` gauges from Prometheus through Grafana. All three are read only and show a sign-in link without a superadmin session. Points and energy stay decimal strings and `bigint`.
