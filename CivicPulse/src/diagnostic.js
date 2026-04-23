// Quick diagnostic to test API connection
console.log('🔍 Testing CivicPulse API Connection...');
console.log('Backend URL: /api (proxied to http://localhost:5000/api)');

// Test 1: Health Check
fetch('/api/health')
  .then(res => res.json())
  .then(data => {
    console.log('✅ Health Check PASSED:', data);
  })
  .catch(err => {
    console.error('❌ Health Check FAILED:', err.message);
  });

// Test 2: Report Issue
setTimeout(() => {
  console.log('\n🔍 Testing Report Issue API...');
  
  const formData = new FormData();
  formData.append('category', 'pothole');
  formData.append('description', 'Test diagnostic issue from browser');
  formData.append('latitude', 23.0225);
  formData.append('longitude', 72.5714);
  formData.append('zone', 'Zone A');

  fetch('/api/issues/report', {
    method: 'POST',
    body: formData,
  })
    .then(async (response) => {
      console.log('Response Status:', response.status);
      console.log('Response OK:', response.ok);
      const data = await response.json();
      console.log('Response Data:', data);
      
      if (response.ok) {
        console.log('✅ Report Issue PASSED - Issue ID:', data.data.issue_id);
      } else {
        console.error('❌ Report Issue FAILED:', data.message);
      }
    })
    .catch(err => {
      console.error('❌ Report Issue FETCH ERROR:', err.message);
      console.error('This usually means:');
      console.error('1. Backend is not running on port 5000');
      console.error('2. CORS is blocking the request');
      console.error('3. Firewall or network issue');
    });
}, 1000);

export default {};
