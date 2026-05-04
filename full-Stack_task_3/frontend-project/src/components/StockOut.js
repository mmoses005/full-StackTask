import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function StockOut() {
  const [form, setForm] = useState({
    spare_part_id: '',
    stock_out_quantity: '',
    stock_out_unit_price: '',
    stock_out_total_price: '',
    stock_out_date: ''
  });
  const [stockOuts, setStockOuts] = useState([]);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    fetchStockOuts();
  }, []);

  const fetchStockOuts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/stock-out', { withCredentials: true });
      setStockOuts(res.data);
    } catch (error) {
      alert('Error fetching stock out records');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.put(`http://localhost:5000/stock-out/${editing}`, form, { withCredentials: true });
        setEditing(null);
      } else {
        await axios.post('http://localhost:5000/stock-out', form, { withCredentials: true });
      }
      alert(editing ? 'Updated successfully' : 'Added successfully');
      setForm({
        spare_part_id: '',
        stock_out_quantity: '',
        stock_out_unit_price: '',
        stock_out_total_price: '',
        stock_out_date: ''
      });
      fetchStockOuts();
    } catch (error) {
      alert('Error saving stock out record');
    }
  };

  const handleEdit = (item) => {
    setForm({
      spare_part_id: item.spare_part_id,
      stock_out_quantity: item.stock_out_quantity,
      stock_out_unit_price: item.stock_out_unit_price,
      stock_out_total_price: item.stock_out_total_price,
      stock_out_date: item.stock_out_date?.slice(0, 10),
    });
    setEditing(item.id);
  };

  const handleCancelEdit = () => {
    setEditing(null);
    setForm({
      spare_part_id: '',
      stock_out_quantity: '',
      stock_out_unit_price: '',
      stock_out_total_price: '',
      stock_out_date: ''
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await axios.delete(`http://localhost:5000/stock-out/${id}`, { withCredentials: true });
      fetchStockOuts();
    } catch (error) {
      alert('Error deleting stock out record');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 p-4">
        <div className="container mx-auto flex justify-between">
          <h1 className="text-white text-xl font-bold">SIMS</h1>
          <div className="space-x-4">
            <Link to="/spare-part" className="text-white hover:underline">Spare Part</Link>
            <Link to="/stock-in" className="text-white hover:underline">Stock In</Link>
            <Link to="/stock-out" className="text-white hover:underline">Stock Out</Link>
            <Link to="/reports" className="text-white hover:underline">Reports</Link>
            <Link to="/login" className="text-white hover:underline">Logout</Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-4">
        <h2 className="text-2xl font-semibold mb-4">{editing ? 'Edit Stock Out' : 'Add Stock Out'}</h2>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Spare Part ID</label>
              <input
                className="w-full p-2 border rounded"
                type="number"
                placeholder="Spare Part ID"
                value={form.spare_part_id}
                onChange={e => setForm({ ...form, spare_part_id: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
              <input
                className="w-full p-2 border rounded"
                type="number"
                placeholder="Quantity"
                value={form.stock_out_quantity}
                onChange={e => setForm({ ...form, stock_out_quantity: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price</label>
              <input
                className="w-full p-2 border rounded"
                type="number"
                step="0.01"
                placeholder="Unit Price"
                value={form.stock_out_unit_price}
                onChange={e => setForm({ ...form, stock_out_unit_price: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total Price</label>
              <input
                className="w-full p-2 border rounded"
                type="number"
                step="0.01"
                placeholder="Total Price"
                value={form.stock_out_total_price}
                onChange={e => setForm({ ...form, stock_out_total_price: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                className="w-full p-2 border rounded"
                type="date"
                value={form.stock_out_date}
                onChange={e => setForm({ ...form, stock_out_date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded" type="submit">
              {editing ? 'Update' : 'Add'}
            </button>
            {editing && (
              <button
                type="button"
                className="flex-1 bg-gray-400 hover:bg-gray-500 text-white p-2 rounded"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <h2 className="text-2xl font-semibold mb-4">Stock Out Records</h2>
        <div className="overflow-x-auto">
          <table className="w-full bg-white rounded shadow-md">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="p-3">ID</th>
                <th className="p-3">Spare Part ID</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Unit Price</th>
                <th className="p-3">Total Price</th>
                <th className="p-3">Date</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stockOuts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-4 text-center text-gray-500">No records found</td>
                </tr>
              ) : (
                stockOuts.map(item => (
                  <tr key={item.id} className="border-t hover:bg-gray-50">
                    <td className="p-3">{item.id}</td>
                    <td className="p-3">{item.spare_part_id}</td>
                    <td className="p-3">{item.stock_out_quantity}</td>
                    <td className="p-3">{item.stock_out_unit_price}</td>
                    <td className="p-3">{item.stock_out_total_price}</td>
                    <td className="p-3">{item.stock_out_date?.slice(0, 10)}</td>
                    <td className="p-3 flex gap-2">
                      <button
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default StockOut;