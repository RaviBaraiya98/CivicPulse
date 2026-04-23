import mongoose from 'mongoose';

async function checkIssues() {
  try {
    await mongoose.connect('mongodb://localhost:27017/civicpulse');
    console.log('Connected to MongoDB');
    
    const count = await mongoose.connection.collection('issues').countDocuments();
    console.log('Total issues in database:', count);
    
    // Check for specific issue
    const specificIssue = await mongoose.connection.collection('issues').findOne({ issue_id: 'ISSUE-2026-05030' });
    console.log('ISSUE-2026-05030 found:', specificIssue ? 'YES' : 'NO');
    
    // Get a sample of existing issue IDs
    const samples = await mongoose.connection.collection('issues')
      .find({})
      .project({ issue_id: 1 })
      .limit(5)
      .toArray();
    
    console.log('Sample issue IDs:', samples.map(s => s.issue_id));
    
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err.message);
  }
  process.exit(0);
}

checkIssues();
