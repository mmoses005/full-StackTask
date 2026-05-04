import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function SparePart() {
  const [form, setForm] = useState({ name: '', category: '', quantity: '', unit_price: '', total_price: '' });
  const [loading, setLoading] = useState(false);
  const categoryOptions = [
    '',
    'Engine',
    'Brakes',
    'Electrical',
    'Suspension',
    'Body',
    'Accessories'
  ];

  useEffect(() => {
    const quantity = parseFloat(form.quantity);
    const unitPrice = parseFloat(form.unit_price);
    if (!isNaN(quantity) && !isNaN(unitPrice) && quantity > 0 && unitPrice > 0) {
      setForm(prev => ({ ...prev, total_price: (quantity * unitPrice).toFixed(2) }));
    }
  }, [form.quantity, form.unit_price]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category || !form.quantity || !form.unit_price || !form.total_price) {
      alert('Please fill all fields');
      return;
    }
    if (parseFloat(form.quantity) <= 0 || parseFloat(form.unit_price) <= 0 || parseFloat(form.total_price) <= 0) {
      alert('Please enter positive values for quantity and prices');
      return;
    }
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/spare-parts', {
        name: form.name.trim(),
        category: form.category,
        quantity: parseFloat(form.quantity),
        unit_price: parseFloat(form.unit_price),
        total_price: parseFloat(form.total_price)
      });
      alert('Spare part added successfully');
      setForm({ name: '', category: '', quantity: '', unit_price: '', total_price: '' });
    } catch (error) {
      alert(error.response?.data?.error || 'Error adding spare part');
    } finally {
      setLoading(false);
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
        <h2 className="text-2xl mb-4">Add Spare Part</h2>
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md">
          <label className="block mb-2 text-sm font-medium text-gray-700">Name</label>
          <input
            className="w-full p-2 mb-4 border rounded"
            placeholder="Enter spare part name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />

          <label className="block mb-2 text-sm font-medium text-gray-700">Category</label>
          <select
            className="w-full p-2 mb-4 border rounded"
            value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}
            required
          >
            {categoryOptions.map(option => (
              <option key={option} value={option} disabled={option === ''}>
                {option === '' ? 'Select category' : option}
              </option>
            ))}
          </select>

          <label className="block mb-2 text-sm font-medium text-gray-700">Quantity</label>
          <input
            className="w-full p-2 mb-4 border rounded"
            type="number"
            placeholder="Enter quantity"
            value={form.quantity}
            min="1"
            onChange={e => setForm({ ...form, quantity: e.target.value })}
            required
          />

          <label className="block mb-2 text-sm font-medium text-gray-700">Unit Price</label>
          <input
            className="w-full p-2 mb-4 border rounded"
            type="number"
            step="0.01"
            placeholder="Enter unit price"
            value={form.unit_price}
            min="0.01"
            onChange={e => setForm({ ...form, unit_price: e.target.value })}
            required
          />

          <label className="block mb-2 text-sm font-medium text-gray-700">Total Price</label>
          <input
            className="w-full p-2 mb-4 border rounded bg-gray-50"
            type="number"
            step="0.01"
            placeholder="Total price will calculate automatically"
            value={form.total_price}
            readOnly
          />

          <button className="w-full bg-blue-500 text-white p-2 rounded disabled:bg-gray-400" type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SparePart;