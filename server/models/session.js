import mongoose from 'mongoose';

const { Schema } = mongoose;

const sessionSchema = new Schema(
  {
    sid: { type: String, required: true, unique: true },
    ingredients: { type: [String], default: [] },
    recipes: { type: [Schema.Types.Mixed], default: [] },
  },
  { collection: 'sessions' }
);

const Session = mongoose.model('Session', sessionSchema);

export default Session;
