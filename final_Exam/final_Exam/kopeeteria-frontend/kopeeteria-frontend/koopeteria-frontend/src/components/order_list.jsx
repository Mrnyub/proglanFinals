import React, { useState, useEffect } from 'react';
import axios from 'axios';

// We accept 'refreshKey' as a prop to know when to reload the list
const OrderList = ({ refreshKey, clerkName, setMessage, setStatus }) => {
  const [orders, setOrders] = useState([]); // Initialize as empty array []
  const [totalRegular, setTotalRegular] = useState(0);
  const [totalDiscounted, setTotalDiscounted] = useState(0);
  const [editingOrderId, setEditingOrderId] = useState(null);
  
  const [updatedOrder, setUpdatedOrder] = useState({ orderName: '', price: '', isDiscounted: false });
  const [isLoaded, setIsLoaded] = useState(true);

  // FETCH ORDERS
  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:8082/kopeetearia-api/orders');
      // Backend returns a simple list now
      setOrders(response.data); 
    } catch (error) {
      console.error('Error fetching orders:', error);
      setMessage('Cannot load details. Something went wrong.');
      setStatus(false);
      setIsLoaded(false);
    }
  };

  // FETCH TOTALS
  const fetchTotal = async () => {
    try {
      const response = await axios.get('http://localhost:8082/kopeetearia-api/total-bill');
      if (response.data.data) {
        setTotalRegular(response.data.data.regularBillTotal);
        setTotalDiscounted(response.data.data.discountedBillTotal);
      }
    } catch (error) {
      console.error('Error fetching total:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUpdatedOrder((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const startEditing = (order) => {
    setEditingOrderId(order.id);
    setUpdatedOrder({
      orderName: order.orderName,
      price: order.price,
      // Backend uses "discounted", Frontend uses "isDiscounted" for the checkbox
      isDiscounted: order.discounted, 
    });
  };

  const handleUpdate = async (id) => {
    try {
      const response = await axios.put(`http://localhost:8082/kopeetearia-api/update/${id}`, {
        orderName: updatedOrder.orderName,
        price: updatedOrder.price,
        discounted: updatedOrder.isDiscounted, // Send "discounted" to match Java
      });

      if (response.data.success) {
        setMessage(response.data.message);
        setEditingOrderId(null);
        fetchOrders(); // Refresh immediately after update
        fetchTotal();
      } else {
        setMessage(response.data.message);
      }
    } catch (error) {
      console.error('Error updating order:', error);
      setMessage('Unable to update order.');
      setStatus(false);
    }
  };

  const cancelEdit = () => {
    setEditingOrderId(null);
    setUpdatedOrder({ orderName: '', price: '', isDiscounted: false });
  };

  const deleteOrder = async (id) => {
    try {
      const response = await axios.delete(`http://localhost:8082/kopeetearia-api/delete/${id}`);
      if (response.data.success) {
        setMessage(response.data.message);
        setOrders(orders.filter((order) => order.id !== id));
        fetchTotal();
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      setMessage('Unable to delete order.');
    }
  };

  // TRIGGER: Re-run this whenever 'refreshKey' changes
  useEffect(() => {
    fetchOrders();
    fetchTotal();
  }, [refreshKey]); 

  return (
    <div className="order-list">
      {isLoaded ? (
        <table>
          <thead>
            <tr>
              <th colSpan="4">Attending Clerk: {clerkName}</th>
            </tr>
            <tr className='th-2'>
              <th>Order Item</th>
              <th>Price</th>
              <th>On 5% Promo?</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, index) => (
              <tr key={order.id} className={index % 2 !== 0 ? 'even-row' : 'odd-row'}>
                
                {/* Name */}
                <td className={editingOrderId === order.id ? 'editing' : ''}>
                  {editingOrderId === order.id ? (
                    <input
                      type="text"
                      name="orderName"
                      value={updatedOrder.orderName}
                      onChange={handleInputChange}
                    />
                  ) : (
                    order.orderName
                  )}
                </td>

                {/* Price */}
                <td className={editingOrderId === order.id ? 'editing' : ''}>
                  {editingOrderId === order.id ? (
                    <input
                      type="number"
                      name="price"
                      value={updatedOrder.price}
                      onChange={handleInputChange}
                    />
                  ) : (
                    `$${order.price}`
                  )}
                </td>

                {/* Discount */}
                <td className={editingOrderId === order.id ? 'editing' : ''}>
                  {editingOrderId === order.id ? (
                    <input
                      type="checkbox"
                      name="isDiscounted"
                      checked={updatedOrder.isDiscounted}
                      onChange={handleInputChange}
                    />
                  ) : (
                    order.discounted ? 'Yes' : 'No'
                  )}
                </td>

                {/* Actions */}
                <td className={editingOrderId === order.id ? 'editing' : ''}>
                  {editingOrderId === order.id ? (
                    <>
                      <button className="order-list-button" onClick={() => handleUpdate(order.id)}>Update</button>
                      <span className="button-separator">|</span>
                      <button className="order-list-button" onClick={cancelEdit}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="order-list-button" onClick={() => startEditing(order)}>Edit</button>
                      <span className="button-separator">|</span>
                      <button className="order-list-button" onClick={() => deleteOrder(order.id)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            
            {/* Totals */}
            <tr>
              <td colSpan="4">Total Regular Bill: <b>${Number(totalRegular).toFixed(2)}</b></td>
            </tr>
            <tr>
              <td colSpan="4">Total Discounted Bill: <b>${Number(totalDiscounted).toFixed(2)}</b></td>
            </tr>
          </tbody>
        </table>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default OrderList;