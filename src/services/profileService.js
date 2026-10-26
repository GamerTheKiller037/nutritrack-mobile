import { getOne, run } from '../db/database';
import { AppError } from '../utils/errors';
import { isValidPhotoUri, validateProfile } from '../utils/validators';

export async function getProfile(userId) {
  const r = await getOne('SELECT * FROM profiles WHERE user_id = ?', [userId]);
  if (!r) return null;
  return {
    sex: r.sex,
    age: r.age,
    weight: r.weight,
    height: r.height,
    activity: r.activity,
    goal: r.goal,
    photoUri: r.photo_uri,
    completed: !!r.completed,
  };
}

export async function saveProfile(userId, input) {
  const { errors, values } = validateProfile(input);
  if (Object.keys(errors).length) throw new AppError('Revisa los datos del perfil.', errors);
  await run(
    'UPDATE profiles SET sex = ?, age = ?, weight = ?, height = ?, activity = ?, goal = ?, completed = 1 WHERE user_id = ?',
    [values.sex, values.age, values.weight, values.height, values.activity, values.goal, userId]
  );
  return getProfile(userId);
}

export async function savePhoto(userId, uri) {
  if (!isValidPhotoUri(uri)) throw new AppError('Imagen no válida.');
  await run('UPDATE profiles SET photo_uri = ? WHERE user_id = ?', [uri, userId]);
  return getProfile(userId);
}
