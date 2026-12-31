const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const register = async (req, res, next) => {
  try {
    const { nombre, email, password, telefono, direccion } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, email y contraseña son obligatorios',
      });
    }

    const existingUser = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe un usuario registrado con este correo electrónico',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Always assign lowest-privilege role on public registration
    const user = await User.create({
      nombre: String(nombre).trim(),
      email: email.toLowerCase().trim(),
      contraseña_hash: hashedPassword,
      rol: 'cliente',
      telefono,
      direccion,
    });

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Configuración de JWT_SECRET faltante en el servidor.',
      });
    }
    const token = jwt.sign(
      { id: user.id, rol: user.rol, email: user.email },
      secret,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        telefono: user.telefono,
        direccion: user.direccion,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor ingrese email y contraseña',
      });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    const isMatch = await bcrypt.compare(password, user.contraseña_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    if (!user.activo) {
      return res.status(403).json({
        success: false,
        message: 'Esta cuenta se encuentra desactivada',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Configuración de JWT_SECRET faltante en el servidor.',
      });
    }
    const token = jwt.sign(
      { id: user.id, rol: user.rol, email: user.email },
      secret,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        telefono: user.telefono,
        direccion: user.direccion,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['contraseña_hash'] },
    });
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { nombre, telefono, direccion, currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    if (nombre) user.nombre = nombre;
    if (telefono !== undefined) user.telefono = telefono;
    if (direccion !== undefined) user.direccion = direccion;

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Debe ingresar su contraseña actual para cambiarla',
        });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.contraseña_hash);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'La contraseña actual no es correcta',
        });
      }
      user.contraseña_hash = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    res.json({
      success: true,
      message: 'Perfil actualizado correctamente',
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        telefono: user.telefono,
        direccion: user.direccion,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
};
