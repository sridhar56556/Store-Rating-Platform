const axios = require('axios');

async function test() {
  try {
    console.log('1. Attempting login as test user...');
    const loginRes = await axios.post('http://localhost:3000/auth/login', {
      email: 'user1@test.com',
      password: 'User@1234'
    });
    const token = loginRes.data.access_token;
    console.log('SUCCESS: Login complete.');

    console.log('2. Querying stores with search query "Pizza in Hyderabad"...');
    const searchRes = await axios.get('http://localhost:3000/stores', {
      params: { search: 'Pizza in Hyderabad' },
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('SUCCESS: Search response received:');
    console.log(JSON.stringify(searchRes.data, null, 2));
  } catch (err) {
    console.error('FAILED: Error during query:', err.response?.data || err.message);
  }
}
test();
