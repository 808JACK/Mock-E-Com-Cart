import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
    productId: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    userId: {
        type: String,
        default: 'guest'
    }
}, {
    timestamps: true
});

// Ensure one cart item per product per user
cartSchema.index({ productId: 1, userId: 1 }, { unique: true });

export default mongoose.model('Cart', cartSchema);