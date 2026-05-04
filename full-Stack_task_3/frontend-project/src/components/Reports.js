import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function Reports() {
  const [date, setDate] = useState('');
  const [stockOutReport, setStockOutReport] = useState([]);
  const [stockStatusReport, setStockStatusReport] = useState([]);

  const fetchStockOutReport = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/reports/stock-out/daily/${date}`, { withCredentials: true });
      setStockOutReport(res.data);
    } catch (error) {
      alert('Error');
    }
  };

  const fetchStockStatusReport = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/reports/stock-status/daily/${date}`, { withCredentials: true });
      setStockStatusReport(res.data);
    } catch (error) {
      alert('Error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 p-4">
        <div className="container mx-auto flex justify-between">
          <h1 className="text-white text-xl">SIMS</h1>
          <div className="space-x-4">
            <Link to="/spare-part" className="text-white">Spare Part</Link>
            <Link to="/stock-in" className="text-white">Stock In</Link>
            <Link to="/stock-out" className="text-white">Stock Out</Link>
            <Link to="/reports" className="text-white">Reports</Link>
            <Link to="/login" className="text-white">Logout</Link>
          </div>
        </div>
      </nav>
      <div className="container mx-auto p-4">
        <h2 className="text-2xl mb-4">Reports</h2>
        <input className="p-2 border mb-4" type="date" value={date} onChange={e => setDate(e.target.value)} />
        <button className="bg-blue-500 text-white p-2 mr-4" onClick={fetchStockOutReport}>Get Stock Out Report</button>
        <button className="bg-blue-500 text-white p-2" onClick={fetchStockStatusReport}>Get Stock Status Report</button>
        <div className="mt-4">
          <h3 className="text-xl mb-2">Stock Out Report</h3>
          <table className="w-full bg-white rounded shadow-md mb-4">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">ID</th>
                <th className="p-2">Spare Part ID</th>
                <th className="p-2">Quantity</th>
                <th className="p-2">Unit Price</th>
                <th className="p-2">Total Price</th>
                <th className="p-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {stockOutReport.map(item => (
                <tr key={item.id} className="border-t">
                  <td className="p-2">{item.id}</td>
                  <td className="p-2">{item.spare_part_id}</td>
                  <td className="p-2">{item.stock_out_quantity}</td>
                  <td className="p-2">{item.stock_out_unit_price}</td>
                  <td className="p-2">{item.stock_out_total_price}</td>
                  <td className="p-2">{item.stock_out_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 className="text-xl mb-2">Stock Status Report</h3>
          <table className="w-full bg-white rounded shadow-md">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Name</th>
                <th className="p-2">Stored Quantity</th>
                <th className="p-2">Stock Out</th>
                <th className="p-2">Remaining</th>
              </tr>
            </thead>
            <tbody>
              {stockStatusReport.map(item => (
                <tr key={item.name} className="border-t">
                  <td className="p-2">{item.name}</td>
                  <td className="p-2">{item.stored_quantity}</td>
                  <td className="p-2">{item.total_out}</td>
                  <td className="p-2">{item.remaining}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Reports;