import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Laptops');
  const [price, setPrice] = useState('');
  const [countInStock, setCountInStock] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  
  // Specifications States
  const [ram, setRam] = useState('');
  const [storage, setStorage] = useState('');
  const [processor, setProcessor] = useState('');
  const [screenSize, setScreenSize] = useState('');
  const [battery, setBattery] = useState('');

  const [editingId, setEditingId] = useState(null);

  // Fetch products from backend
  const fetchProducts = () => {
    axios.get('http://localhost:5000/api/products')
      .then((response) => {
        setProducts(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching products:', error);
        setLoading(false);
      });
  };

  // Fetch orders from backend
  const fetchOrders = () => {
    axios.get('http://localhost:5000/api/orders')
      .then((response) => {
        setOrders(response.data);
      })
      .catch((error) => {
        console.error('Error fetching orders:', error);
      });
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setBrand('');
    setCategory('Laptops');
    setPrice('');
    setCountInStock('');
    setDescription('');
    setImage('');
    setRam('');
    setStorage('');
    setProcessor('');
    setScreenSize('');
    setBattery('');
  };

  // Form Submit (POST or PUT)
  const handleSubmit = (e) => {
    e.preventDefault();
    const productData = { 
      name, 
      brand, 
      category, 
      price: Number(price), 
      countInStock: Number(countInStock),
      description, 
      image,
      specifications: { ram, storage, processor, screenSize, battery }
    };

    if (editingId) {
      axios.put(`http://localhost:5000/api/products/${editingId}`, productData)
        .then(() => {
          alert("Product updated successfully!");
          resetForm();
          fetchProducts();
        })
        .catch((error) => console.error('Error updating product:', error));
    } else {
      axios.post('http://localhost:5000/api/products', productData)
        .then(() => {
          alert("Product added successfully!");
          resetForm();
          fetchProducts();
        })
        .catch((error) => console.error('Error adding product:', error));
    }
  };

  // Edit Product
  const handleEdit = (product) => {
    setEditingId(product._id);
    setName(product.name || '');
    setBrand(product.brand || '');
    setCategory(product.category || 'Laptops');
    setPrice(product.price || '');
    setCountInStock(product.countInStock || '');
    setDescription(product.description || '');
    setImage(product.image || '');
    setRam(product.specifications?.ram || '');
    setStorage(product.specifications?.storage || '');
    setProcessor(product.specifications?.processor || '');
    setScreenSize(product.specifications?.screenSize || '');
    setBattery(product.specifications?.battery || '');
  };

  // Delete Product
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      axios.delete(`http://localhost:5000/api/products/${id}`)
        .then(() => {
          alert("Product deleted successfully!");
          fetchProducts();
        })
        .catch((error) => console.error('Error deleting product:', error));
    }
  };

  // Handle Placing an Order
  const handleOrder = (product) => {
    const orderData = {
      user: "Guest Customer",
      orderItems: [
        {
          name: product.name,
          quantity: 1,
          image: product.image,
          price: product.price,
          product: product._id
        }
      ],
      shippingAddress: {
        address: "123 Main Street",
        city: "Addis Ababa",
        postalCode: "1000",
        country: "Ethiopia"
      },
      paymentMethod: "Cash on Delivery",
      totalPrice: product.price
    };

    axios.post('http://localhost:5000/api/orders', orderData)
      .then((response) => {
        alert("Order placed successfully! Order ID: " + response.data._id);
        fetchOrders();
      })
      .catch((error) => {
        console.error('Error placing order:', error);
        alert("Failed to place order.");
      });
  };

  // Delete Order
  const handleDeleteOrder = (id) => {
    if (window.confirm("Are you sure you want to delete this order?")) {
      axios.delete(`http://localhost:5000/api/orders/${id}`)
        .then(() => {
          alert("Order deleted successfully!");
          fetchOrders();
        })
        .catch((error) => console.error('Error deleting order:', error));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 font-sans">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">
          🛒 Electronics E-Commerce Store
        </h1>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-10 space-y-4">
          <h2 className="text-xl font-semibold text-gray-700">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" 
              placeholder="Product Name" 
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
            />
            <input 
              type="text" 
              placeholder="Brand (e.g., Samsung, Dell)" 
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={brand} 
              onChange={(e) => setBrand(e.target.value)} 
              required 
            />
            <select 
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={category} 
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Laptops">Laptops</option>
              <option value="Smartphones">Smartphones</option>
              <option value="Tablets">Tablets</option>
              <option value="Accessories">Accessories</option>
              <option value="Audio">Audio</option>
              <option value="Gaming">Gaming</option>
            </select>
            <input 
              type="number" 
              placeholder="Price ($)" 
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={price} 
              onChange={(e) => setPrice(e.target.value)} 
              required 
            />
            <input 
              type="number" 
              placeholder="Count In Stock" 
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={countInStock} 
              onChange={(e) => setCountInStock(e.target.value)} 
              required 
            />
            <input 
              type="url" 
              placeholder="Image URL (http://...)" 
              className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={image} 
              onChange={(e) => setImage(e.target.value)} 
              required 
            />
          </div>

          {/* Specifications Inputs */}
          <div className="border-t pt-4 mt-4">
            <h3 className="text-sm font-bold text-gray-600 mb-2">Specifications</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <input type="text" placeholder="RAM (e.g., 16GB)" className="border p-2 text-sm rounded" value={ram} onChange={(e) => setRam(e.target.value)} />
              <input type="text" placeholder="Storage (e.g., 512GB)" className="border p-2 text-sm rounded" value={storage} onChange={(e) => setStorage(e.target.value)} />
              <input type="text" placeholder="Processor (e.g., i7)" className="border p-2 text-sm rounded" value={processor} onChange={(e) => setProcessor(e.target.value)} />
              <input type="text" placeholder="Screen Size (e.g., 15.6inch)" className="border p-2 text-sm rounded" value={screenSize} onChange={(e) => setScreenSize(e.target.value)} />
              <input type="text" placeholder="Battery (e.g., 5000mAh)" className="border p-2 text-sm rounded" value={battery} onChange={(e) => setBattery(e.target.value)} />
            </div>
          </div>

          <textarea 
            placeholder="Product Description" 
            className="w-full border p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            required 
          />

          <div className="flex gap-2">
            <button 
              type="submit" 
              className="flex-1 bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition duration-200"
            >
              {editingId ? "Update Product" : "Add Product"}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={resetForm}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition duration-200"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Product List */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Product List</h2>
        
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-500">No products found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-200 flex flex-col justify-between">
                <div>
                  <div className="relative">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-48 object-cover"
                    />
                    <span className="absolute top-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      {product.category}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="text-lg font-bold text-gray-800">{product.name}</h3>
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-500"><b>Brand:</b> {product.brand}</p>
                      <span className={`text-xs px-2 py-0.5 rounded font-bold ${product.countInStock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {product.countInStock > 0 ? `Stock: ${product.countInStock}` : 'Out of Stock'}
                      </span>
                    </div>

                    <p className="text-xl font-bold text-green-600">${product.price}</p>
                    
                    {/* Specifications Display */}
                    {product.specifications && (
                      <div className="bg-gray-50 p-2 rounded text-xs text-gray-600 space-y-1">
                        {product.specifications.ram && <p><b>RAM:</b> {product.specifications.ram}</p>}
                        {product.specifications.storage && <p><b>Storage:</b> {product.specifications.storage}</p>}
                        {product.specifications.processor && <p><b>Processor:</b> {product.specifications.processor}</p>}
                        {product.specifications.screenSize && <p><b>Screen:</b> {product.specifications.screenSize}</p>}
                        {product.specifications.battery && <p><b>Battery:</b> {product.specifications.battery}</p>}
                      </div>
                    )}

                    <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="p-4 bg-gray-50 flex flex-col gap-2 border-t">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(product)}
                      className="flex-1 bg-yellow-500 text-white py-1 rounded text-sm font-semibold hover:bg-yellow-600 transition"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(product._id)}
                      className="flex-1 bg-red-500 text-white py-1 rounded text-sm font-semibold hover:bg-red-600 transition"
                    >
                      Delete
                    </button>
                  </div>
                  <button 
                    onClick={() => handleOrder(product)}
                    className="w-full bg-green-600 text-white py-2 rounded text-sm font-semibold hover:bg-green-700 transition"
                  >
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Orders Management Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">📦 Orders Management List</h2>
          
          {orders.length === 0 ? (
            <p className="text-gray-500">No orders found.</p>
          ) : (
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-200 text-gray-700 text-sm">
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Total ($)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id} className="border-b hover:bg-gray-50 text-sm">
                      <td className="p-3 font-mono text-xs">{order._id}</td>
                      <td className="p-3">{order.user}</td>
                      <td className="p-3 font-bold text-green-600">${order.totalPrice}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${order.isDelivered ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {order.isDelivered ? 'Delivered' : 'Pending'}
                        </span>
                      </td>
                      <td className="p-3">
                        <button 
                          onClick={() => handleDeleteOrder(order._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-red-600 transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;