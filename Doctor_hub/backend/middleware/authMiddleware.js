const jwt = require('jsonwebtoken');

// Protect routes - JWT authentication
exports.protect = async (req, res, next) => {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
        return res.status(401).json({ 
            success: false,
            error: 'Not authorized, no token' 
        });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false,
            error: 'Not authorized, token failed' 
        });
    }
};

// Role-based access control
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false,
                error: 'Authentication required' 
            });
        }
        
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false,
                error: `Not authorized. Required role: ${roles.join(' or ')}` 
            });
        }
        
        next();
    };
};

// Check if user is patient
exports.isPatient = (req, res, next) => {
    if (req.user.role !== 'patient') {
        return res.status(403).json({ 
            success: false,
            error: 'Only patients can access this resource' 
        });
    }
    next();
};

// Check if user is doctor
exports.isDoctor = (req, res, next) => {
    if (req.user.role !== 'doctor') {
        return res.status(403).json({ 
            success: false,
            error: 'Only doctors can access this resource' 
        });
    }
    next();
};

// Check if user is assistant or admin
exports.isAssistantOrAdmin = (req, res, next) => {
    const allowedRoles = ['assistant', 'admin', 'super_admin'];
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ 
            success: false,
            error: 'Only assistants or admins can access this resource' 
        });
    }
    next();
};

// Check if user is admin or super admin
exports.isAdmin = (req, res, next) => {
    const allowedRoles = ['admin', 'super_admin'];
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ 
            success: false,
            error: 'Only admins can access this resource' 
        });
    }
    next();
};

// Check if user is super admin
exports.isSuperAdmin = (req, res, next) => {
    if (req.user.role !== 'super_admin') {
        return res.status(403).json({ 
            success: false,
            error: 'Only super admins can access this resource' 
        });
    }
    next();
};