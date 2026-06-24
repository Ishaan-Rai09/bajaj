const healthController = (req, res) => {
    res.status(200).json({
        is_success: true,
        user_id: process.env.USER_ID || 'fullname_ddmmyyyy',
        email_id: process.env.OFFICIAL_EMAIL || 'email@chitkara.edu.in',
        college_roll_number: process.env.COLLEGE_ROLL_NUMBER || 'roll_number'
    });
};

module.exports = healthController;
