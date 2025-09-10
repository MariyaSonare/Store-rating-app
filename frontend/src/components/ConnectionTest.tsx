import React, { useState, useEffect } from 'react';

const ConnectionTest: React.FC = () => {
  const [status, setStatus] = useState<string>('Testing...');
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    // Test backend connection when component loads
    fetch('http://localhost:3000')
      .then(response => {
        setStatus(`✅ Connected! Status: ${response.status}`);
        return response.json();
      })
      .then(data => setData(data))
      .catch(error => setStatus(`❌ Error: ${error.message}`));
  }, []);

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '10px' }}>
      <h3>Backend Connection Test</h3>
      <p><strong>Status:</strong> {status}</p>
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
};

export default ConnectionTest;