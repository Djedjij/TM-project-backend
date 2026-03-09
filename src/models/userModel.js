const { User } = require('./index');

const getUserByEmail = async (email) => {
  if (!email) return null;
  return await User.findOne({ where: { email }, raw: true });
};

const getUserByUuid = async (uuid) => {
  if (!uuid) return null;
  return await User.findOne({ where: { uuid }, raw: true });
};

const createUser = async (userData) => {
  const { email, password_hash, name, role } = userData;
  const user = await User.create({
    email,
    password_hash,
    name: name || null,
    role: role || 'user',
  });
  return user.get({ plain: true });
};

const toSafeUser = (user) => {
  if (!user) return null;
  // Не возвращаем hash пароля и внутренний id; uuid отдаём как id
  // eslint-disable-next-line no-unused-vars
  const { password_hash, id, uuid, ...rest } = user;
  return { id: uuid, ...rest };
};

module.exports = {
  getUserByEmail,
  getUserByUuid,
  createUser,
  toSafeUser,
};

