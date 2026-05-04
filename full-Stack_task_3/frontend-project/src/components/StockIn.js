import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function StockIn() {
  const [form, setForm] = useState({ spare_part_id: '', stock_in_quantity: '', stock_in_date: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/stock-in', form);
      alert('Added');
      setForm({ spare_part_id: '', stock_in_quantity: '', stock_in_date: '' });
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
        <h2 className="text-2xl mb-4">Add Stock In</h2>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md">
          <input className="w-full p-2 mb-4 border" type="number" placeholder="Spare Part ID" value={form.spare_part_id} onChange={e => setForm({...form, spare_part_id: e.target.value})} />
          <input className="w-full p-2 mb-4 border" type="number" placeholder="Quantity" value={form.stock_in_quantity} onChange={e => setForm({...form, stock_in_quantity: e.target.value})} />
          <input className="w-full p-2 mb-4 border" type="date" placeholder="Date" value={form.stock_in_date} onChange={e => setForm({...form, stock_in_date: e.target.value})} />
          <button className="w-full bg-blue-500 text-white p-2" type="submit">Add</button>
        </form>
      </div>
    </div>
  );
}

export default StockIn;