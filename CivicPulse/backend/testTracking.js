import dotenv from 'dotenv';

dotenv.config();

const API_BASE = 'http://localhost:5000/api';

async function testTrackingEndpoints() {
  console.log('🧪 Testing Public Tracking Endpoints\n');

  try {
    // Test 1: Get recent issues
    console.log('1️⃣ Testing GET /api/issues/recent');
    const recentResponse = await fetch(`${API_BASE}/issues/recent?limit=3`);
    const recentData = await recentResponse.json();
    
    if (recentData.success) {
      console.log('✅ Success! Found', recentData.data.length, 'recent issues');
      if (recentData.data.length > 0) {
        const sampleIssue = recentData.data[0];
        console.log('   Sample Issue:', sampleIssue.issue_id);
        
        // Test 2: Track specific issue
        console.log('\n2️⃣ Testing GET /api/issues/track/:issueId');
        const trackResponse = await fetch(`${API_BASE}/issues/track/${sampleIssue.issue_id}`);
        const trackData = await trackResponse.json();
        
        if (trackData.success) {
          console.log('✅ Success! Issue details:');
          console.log('   ID:', trackData.data.issue_id);
          console.log('   Category:', trackData.data.category);
          console.log('   Status:', trackData.data.status);
          console.log('   Description:', trackData.data.description.substring(0, 50) + '...');
          console.log('   Status History:', trackData.data.status_history.length, 'updates');
        } else {
          console.log('❌ Failed:', trackData.message);
        }
      }
    } else {
      console.log('❌ Failed:', recentData.message);
    }

    console.log('\n✅ All tests completed!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testTrackingEndpoints();
