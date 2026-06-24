const { processHierarchy } = require('../services/hierarchyService');

const bfhlController = async (req, res, next) => {
    try {
        const { data } = req.body;

        if (!Array.isArray(data)) {
            return res.status(400).json({
                is_success: false,
                error: 'Request body must contain a "data" array'
            });
        }

        const result = processHierarchy(data);

        return res.status(200).json({
            user_id: process.env.USER_ID || 'fullname_ddmmyyyy',
            email_id: process.env.OFFICIAL_EMAIL || 'email@chitkara.edu.in',
            college_roll_number: process.env.COLLEGE_ROLL_NUMBER || 'roll_number',
            ...result
        });
    } catch (err) {
        next(err);
    }
};

module.exports = bfhlController;
