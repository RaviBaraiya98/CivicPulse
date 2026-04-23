async function testAdminAuth() {
  try {
    console.log('=== Testing Admin Authentication ===\n');
    
    // Test 1: Login
    console.log('1. Testing admin login...');
    const loginResponse = await fetch('http://localhost:5000/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      }),
    });
    
    const loginData = await loginResponse.json();
    console.log('Login Response:', JSON.stringify(loginData, null, 2));
    
    if (!loginData.success) {
      console.error('\n❌ Login failed:', loginData.message);
      return;
    }
    
    console.log('\n✅ Login successful!');
    console.log('Token:', loginData.data.token);
    console.log('Admin:', loginData.data.admin);
    
    // Test 2: Access protected route with token
    console.log('\n2. Testing protected route access...');
    const token = loginData.data.token;
    
    const profileResponse = await fetch('http://localhost:5000/api/admin/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    const profileData = await profileResponse.json();
    console.log('Profile Response:', JSON.stringify(profileData, null, 2));
    
    if (!profileData.success) {
      console.error('\n❌ Protected route access failed:', profileData.message);
      return;
    }
    
    console.log('\n✅ Protected route access successful!');
    
    // Test 3: Get issues with token
    console.log('\n3. Testing issues endpoint...');
    const issuesResponse = await fetch('http://localhost:5000/api/issues', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    
    const issuesData = await issuesResponse.json();
    console.log('Issues Response Status:', issuesResponse.status);
    console.log('Issues Response:', JSON.stringify(issuesData, null, 2));
    
    if (!issuesData.success) {
      console.error('\n❌ Issues endpoint access failed:', issuesData.message);
      return;
    }
    
    console.log('\n✅ Issues endpoint access successful!');
    console.log(`Found ${issuesData.data?.issues?.length || 0} issues`);
    
    console.log('\n=== All authentication tests passed! ===');
    
  } catch (error) {
    console.error('\n❌ Error during testing:', error.message);
  }
}

testAdminAuth();
