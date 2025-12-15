import React, { useState } from 'react';
import '../css/styles.css';
import Header from '../components/header';
import Marquee from '../components/marquee';
import OrderForm from '../components/input';
import OrderList from '../components/order_list';
import DrinksBanner from '../components/banner';
import Footer from '../components/footer';
import Alert from '../components/alert';

function App() {
  // 1. REFRESH SIGNAL: Instead of tracking orders here, we just track a "version number"
  const [refreshKey, setRefreshKey] = useState(0);
  
  const clerkName = 'Jane Doe';
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState(true);

  // 2. TRIGGER: When an order is added, we increment this number
  const triggerRefresh = () => {
    setRefreshKey(oldKey => oldKey + 1);
  };

  const handleCloseAlert = () => {
    setMessage('');
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Marquee />
      <Alert message={message} onClose={handleCloseAlert} status={status} errorMsg={!status} />
      
      <div className="content" style={{ flex: 1 }}>
        <DrinksBanner />
        <div className="order-section">
          {/* Pass the Trigger function to the Form */}
          <OrderForm 
            addOrder={triggerRefresh} 
            setMessage={setMessage} 
            setStatus={setStatus} 
          />
          
          {/* Pass the Signal (refreshKey) to the List */}
          <OrderList 
            refreshKey={refreshKey} 
            clerkName={clerkName} 
            setMessage={setMessage} 
            setStatus={setStatus}  
          />
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default App;