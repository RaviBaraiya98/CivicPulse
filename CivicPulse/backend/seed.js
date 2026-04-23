import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Admin from './models/Admin.js';
import Issue from './models/Issue.js';

// Load environment variables
dotenv.config();

/**
 * Seed script to populate database with initial data
 * Run with: npm run seed
 */

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    // Clear existing data
    console.log('\nClearing existing data...');
    await Admin.deleteMany({});
    await Issue.deleteMany({});
    console.log('✓ Cleared existing collections');

    // Create sample admins
    console.log('\nCreating sample admins...');
    const admins = [
      {
        admin_id: 'ADMIN-00001',
        name: 'System Administrator',
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        department: 'Administration',
        email: 'admin@civicpulse.gov',
        phone: '+91-9876543210'
      },
      {
        admin_id: 'ADMIN-00002',
        name: 'Public Works Supervisor',
        username: 'supervisor1',
        password: 'super123',
        role: 'supervisor',
        department: 'Public Works',
        email: 'supervisor@civicpulse.gov',
        phone: '+91-9876543211'
      },
      {
        admin_id: 'ADMIN-00003',
        name: 'Field Operator',
        username: 'operator1',
        password: 'oper123',
        role: 'operator',
        department: 'Maintenance',
        email: 'operator@civicpulse.gov',
        phone: '+91-9876543212'
      }
    ];

    // Create admins one by one to trigger password hashing
    for (const adminData of admins) {
      const admin = new Admin(adminData);
      await admin.save();
    }
    console.log(`✓ Created ${admins.length} admin accounts`);

    // Create sample issues
    console.log('\nCreating sample issues...');
    const currentYear = new Date().getFullYear();
    
    const issues = [
      {
        issue_id: `ISSUE-${currentYear}-00001`,
        category: 'pothole',
        description: 'Large pothole on main road causing traffic disruption. Immediate attention required.',
        latitude: 23.0225,
        longitude: 72.5714,
        zone: 'Zone A',
        severity: 'high',
        status: 'open',
        reported_by: 'Rajesh Kumar',
        contact: '+91-9988776655',
        upvotes: 12,
        status_history: [{
          status: 'open',
          updated_by: 'System',
          comment: 'Issue reported by citizen',
          timestamp: new Date()
        }]
      },
      {
        issue_id: `ISSUE-${currentYear}-00002`,
        category: 'streetlight-failure',
        description: 'Street lights not working in residential area. Safety concern during night hours.',
        latitude: 23.0330,
        longitude: 72.5450,
        zone: 'Zone B',
        severity: 'medium',
        status: 'inProgress',
        reported_by: 'Priya Patel',
        contact: '+91-9988776656',
        upvotes: 8,
        assigned_department: 'Electrical Department',
        status_history: [
          {
            status: 'open',
            updated_by: 'System',
            comment: 'Issue reported by citizen',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'inProgress',
            updated_by: 'Public Works Supervisor',
            comment: 'Assigned to electrical team for inspection',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          }
        ]
      },
      {
        issue_id: `ISSUE-${currentYear}-00003`,
        category: 'garbage-overflow',
        description: 'Garbage bin overflowing at market area. Creating hygiene issues.',
        latitude: 23.0180,
        longitude: 72.5800,
        zone: 'Zone A',
        severity: 'medium',
        status: 'resolved',
        reported_by: 'Anonymous',
        upvotes: 5,
        assigned_department: 'Waste Management',
        status_history: [
          {
            status: 'open',
            updated_by: 'System',
            comment: 'Issue reported by citizen',
            timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'inProgress',
            updated_by: 'Field Operator',
            comment: 'Cleaning crew dispatched',
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'resolved',
            updated_by: 'Field Operator',
            comment: 'Area cleaned and bins emptied',
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
          }
        ]
      },
      {
        issue_id: `ISSUE-${currentYear}-00004`,
        category: 'water-leakage',
        description: 'Major water pipe leakage causing water wastage and road damage.',
        latitude: 23.0420,
        longitude: 72.5320,
        zone: 'Zone C',
        severity: 'critical',
        status: 'inProgress',
        reported_by: 'Amit Shah',
        contact: '+91-9988776657',
        upvotes: 15,
        assigned_department: 'Water Supply',
        status_history: [
          {
            status: 'open',
            updated_by: 'System',
            comment: 'Issue reported by citizen',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'inProgress',
            updated_by: 'System Administrator',
            comment: 'Emergency team dispatched. High priority.',
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000)
          }
        ]
      },
      {
        issue_id: `ISSUE-${currentYear}-00005`,
        category: 'drainage-issue',
        description: 'Blocked drainage causing waterlogging during rain.',
        latitude: 23.0150,
        longitude: 72.4900,
        zone: 'Zone D',
        severity: 'high',
        status: 'open',
        reported_by: 'Neha Desai',
        contact: '+91-9988776658',
        upvotes: 6,
        status_history: [{
          status: 'open',
          updated_by: 'System',
          comment: 'Issue reported by citizen',
          timestamp: new Date()
        }]
      },
      {
        issue_id: `ISSUE-${currentYear}-00006`,
        category: 'road-damage',
        description: 'Road surface severely damaged. Risk of accidents.',
        latitude: 23.0280,
        longitude: 72.4750,
        zone: 'Zone E',
        severity: 'critical',
        status: 'verified',
        reported_by: 'Vikram Singh',
        contact: '+91-9988776659',
        upvotes: 20,
        assigned_department: 'Road Maintenance',
        status_history: [
          {
            status: 'open',
            updated_by: 'System',
            comment: 'Issue reported by citizen',
            timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'inProgress',
            updated_by: 'Public Works Supervisor',
            comment: 'Road repair work initiated',
            timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'resolved',
            updated_by: 'Field Operator',
            comment: 'Road resurfacing completed',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
          },
          {
            status: 'verified',
            updated_by: 'Public Works Supervisor',
            comment: 'Quality check passed. Issue closed.',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
          }
        ]
      }
    ];

    await Issue.insertMany(issues);
    console.log(`✓ Created ${issues.length} sample issues`);

    console.log('\n========================================');
    console.log('Database seeding completed successfully!');
    console.log('========================================\n');
    console.log('Admin Credentials:');
    console.log('------------------');
    console.log('Admin: username=admin, password=admin123');
    console.log('Supervisor: username=supervisor1, password=super123');
    console.log('Operator: username=operator1, password=oper123\n');

    // Close connection
    await mongoose.connection.close();
    console.log('✓ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();
