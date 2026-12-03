import HandoverChecklistRepo from '../../repo/handover/HandoverChecklistRepo';
import sequelize from '../../config/database';
async function runDirectDbTest() {
  try {
    // 1. Database connection check
    await sequelize.authenticate();
    console.log('Database connected successfully!');

    const repo = new HandoverChecklistRepo();

    // 2. Test createMultiple (Insert data)
    console.log('\n--- Testing createMultiple ---');
    const dummyChecklists = [
      { projectId: 1, category: 'Database', isChecked: false },
      { projectId: 1, category: 'Deployment', isChecked: true }
    ];
    
    const insertResult = await repo.createMultiple(dummyChecklists);
    console.log('Insert Result:', JSON.stringify(insertResult, null, 2));

    // 3. Test findByProjectId (Fetch data)
    console.log('\n--- Testing findByProjectId ---');
    const fetchResult = await repo.findByProjectId(1);
    console.log('Fetch Result:', JSON.stringify(fetchResult, null, 2));

  } catch (error) {
    console.error('❌ Error executing repo methods:', error);
  } finally {
    // Connection close kore deya jate script hang na hoye thake
    await sequelize.close();
    console.log('\n Database connection closed.');
  }
}

runDirectDbTest();