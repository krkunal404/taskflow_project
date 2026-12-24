import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters'],
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project owner is required'],
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

projectSchema.pre('save', function ensureOwnerInMembers(next) {
  if (this.owner) {
    const ownerId = this.owner.toString();
    const seen = new Set();
    const uniqueMembers = [];

    for (const memberId of this.members || []) {
      const str = memberId.toString();
      if (!seen.has(str)) {
        seen.add(str);
        uniqueMembers.push(memberId);
      }
    }

    if (!seen.has(ownerId)) {
      uniqueMembers.unshift(this.owner);
    }

    this.members = uniqueMembers;
  }
  next();
});

projectSchema.index({ owner: 1 });
projectSchema.index({ members: 1 });
projectSchema.index({ owner: 1, createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);

export default Project;
