import React, { useState } from 'react';
import axios from 'axios';

const OrderForm = ({ addOrder, setMessage, setStatus }) => {
  const [item, setItem] = useState('');
  const [price, setPrice] = useState('');
  // FIX 1: Initialize as boolean 'false', not empty string ''
  const [onPromo, setOnPromo] = useState(false); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const newOrder = {
        orderName: item,
        price: parseFloat(price),
        discounted: onPromo, // Now strictly sends true/false
      };

      const response = await axios.post('http://localhost:8082/kopeetearia-api/add-order', newOrder);
      
      // FIX 2: The new backend returns the Order object directly (status 200)
      // It does NOT return { success: true, message: ... } for add-order.
      if (response.status === 200) {
        addOrder(response.data); // Update parent list with the new order
        setMessage("Order added successfully!"); 
        setStatus(true); // Optional: ensure status is green/true
      } 
    } catch (error) {
      console.error('Error adding order:', error);
      setMessage('Unable to add order. Something went wrong');
      setStatus(false);
    } finally {
      setItem('');
      setPrice('');
      setOnPromo(false); // Reset to boolean false
    }
  };

  return (
    <form onSubmit={handleSubmit} className="order-form">
      <div className="input-list">
        <table>
          <thead>
            <tr>
              <th>Order Item</th>
              <th>Price</th>
              <th>On 5% Promo?</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <input
                  type="text"
                  value={item}
                  id="ordName"
                  onChange={(e) => setItem(e.target.value)}
                  required
                />
              </td>
              <td>
                <input
                  type="number"
                  id="ordPrice"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </td>
              <td>
                <input
                  type="checkbox"
                  checked={onPromo}
                  id="ordDiscounted"
                  // React handles boolean checked state correctly here
                  onChange={(e) => setOnPromo(e.target.checked)} 
                />
              </td>
              <td>
                <button className="button-radial" id="addOrderBtn" type="submit">Place Order</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </form>
  );
};

export default OrderForm;