import * as admin from './admin';
import * as user from './user';

const updates = [...Object.values(user), ...Object.values(admin)]
  .flat()
  .filter((value) => typeof value === 'function');

export default updates;
