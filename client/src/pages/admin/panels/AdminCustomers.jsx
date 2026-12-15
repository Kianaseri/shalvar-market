import { useCallback, useEffect, useState } from "react";
import { fetchAdminCustomer, fetchAdminCustomers } from "../../../services/api";
import { Alert, Empty, Loading, Modal, formatDate, formatMoney, formatNumber, statusLabels } from "./AdminShared";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try { setCustomers(await fetchAdminCustomers(search)); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openCustomer = async (customer) => {
    setError("");
    try { setSelected(await fetchAdminCustomer(customer.customer_phone)); }
    catch (requestError) { setError(requestError.message); }
  };

  return (
    <div className="admin-section">
      <Alert error={error} />
      <section className="admin-panel">
        <div className="admin-panel__heading"><div><h2>مشتریان</h2><p>اطلاعات مشتریان ثبت‌کننده سفارش، بر اساس شماره تماس</p></div></div>
        <div className="admin-toolbar"><input className="admin-input admin-toolbar__search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جست‌وجوی نام یا شماره موبایل..." /></div>
        {loading ? <Loading /> : customers.length === 0 ? <Empty>مشتری‌ای با این مشخصات پیدا نشد.</Empty> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>نام مشتری</th><th>شماره تماس</th><th>تعداد سفارش</th><th>خرید تأییدشده</th><th>آخرین سفارش</th><th>عملیات</th></tr></thead>
              <tbody>{customers.map((customer) => (
                <tr key={customer.customer_phone}>
                  <td><strong>{customer.customer_name}</strong></td><td dir="ltr">{customer.customer_phone}</td>
                  <td>{formatNumber(customer.orders_count)}</td><td>{formatMoney(customer.total_spent)}</td><td>{formatDate(customer.last_order_at)}</td>
                  <td><button type="button" className="admin-button admin-button--small" onClick={() => openCustomer(customer)}>سوابق سفارش</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      {selected && <Modal title={`سوابق ${selected.customer_name}`} onClose={() => setSelected(null)} wide>
        <div className="admin-order-summary">
          <div><small>نام مشتری</small><strong>{selected.customer_name}</strong></div>
          <div><small>شماره تماس</small><strong dir="ltr">{selected.customer_phone}</strong></div>
          <div><small>تعداد سفارش‌ها</small><strong>{formatNumber(selected.orders_count)}</strong></div>
          <div><small>مجموع خرید تأییدشده</small><strong>{formatMoney(selected.total_spent)}</strong></div>
        </div>
        <div className="admin-table-wrap"><table className="admin-table">
          <thead><tr><th>کد سفارش</th><th>وضعیت</th><th>مبلغ</th><th>تاریخ</th></tr></thead>
          <tbody>{(selected.orders || []).map((order) => <tr key={order.id}>
            <td>{order.public_code}</td><td>{statusLabels[order.status] || order.status}</td><td>{formatMoney(order.total)}</td><td>{formatDate(order.created_at)}</td>
          </tr>)}</tbody>
        </table></div>
      </Modal>}
    </div>
  );
}

export default AdminCustomers;
