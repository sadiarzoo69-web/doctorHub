const bcrypt = require('bcryptjs');
const { pool } = require('./config/db');
require('dotenv').config();

async function fixPasswords() {
    try {
        const hash = await bcrypt.hash('123456', 10);
        console.log('Generated hash:', hash);

        const [result] = await pool.execute(
            'UPDATE users SET password = ?',
            [hash]
        );

        console.log(`✅ Updated ${result.affectedRows} users — all passwords reset to: 123456`);

        // Show all users
        const [users] = await pool.execute('SELECT id, email, role FROM users');
        console.log('\n📋 All users in database:');
        users.forEach(u => console.log(`  [${u.role}] ${u.email}`));

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
}

fixPasswords();
