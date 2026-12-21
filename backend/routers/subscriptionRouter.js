import express from "express";
import { authUser } from "../middlewares/authMiddleware.js";
import tenantMiddleware from "../middlewares/tenantMiddleware.js";
import {
  getPlans,
  getMyPlan,
  getUsage,
  createOrder,
  verifyPayment,
  cancelSubscription,
  handleWebhook,
  createStripeSession,
  verifyStripeSession,
  handleStripeWebhook,
  createPortalSession,
  changeStripePlan,
  createDodoSession,
  verifyDodoSession,
  createDodoPortalSession,
  handleDodoWebhook,
  validateCoupon,
} from "../controllers/subscriptionController.js";

const subscriptionRouter = express.Router();

/**
 * Guard middleware for Razorpay endpoints.
 * Disabled by default (returns 404) unless RAZORPAY_ENABLED="true".
 */
const checkRazorpayEnabled = (req, res, next) => {
  if (process.env.RAZORPAY_ENABLED !== "true") {
    return res.status(404).json({
      success: false,
      message: "Razorpay payment gateway is disabled.",
    });
  }
  next();
};

// ── Public / Webhook Routes ──
subscriptionRouter.get("/plans", getPlans);
subscriptionRouter.post("/dodo/webhook", handleDodoWebhook); // Dodo Payments webhook listener (primary)
subscriptionRouter.post("/stripe/webhook", handleStripeWebhook); // Stripe webhook listener (supported)
subscriptionRouter.post("/webhook", checkRazorpayEnabled, handleWebhook); // Razorpay webhook listener (behind flag)

const requireBillingAccess = (req, res, next) => {
  const user = req.user;
  const roleName = user?.roleId?.roleName;
  const permissions = user?.roleId?.permissions || [];
  if (
    roleName === "Admin" ||
    permissions.includes("manage:billing") ||
    permissions.includes("manage:workspace") ||
    permissions.includes("view:setting-master")
  ) {
    return next();
  }
  return res.status(403).json({
    message: "Only workspace Administrators or billing managers can manage billing and subscriptions.",
    success: false,
  });
};

// ── Protected Routes (Strictly Tenant Isolated) ──
subscriptionRouter.use(authUser, tenantMiddleware);

subscriptionRouter.get("/my-plan", getMyPlan);
subscriptionRouter.get("/usage", getUsage);
subscriptionRouter.post("/validate-coupon", validateCoupon);

// Dodo Payments Checkout, Verification & Customer Portal
subscriptionRouter.post("/dodo/create-checkout-session", requireBillingAccess, createDodoSession);
subscriptionRouter.get("/dodo/verify-session", requireBillingAccess, verifyDodoSession);
subscriptionRouter.post("/dodo/create-portal-session", requireBillingAccess, createDodoPortalSession);

// Stripe Checkout, Verification, Customer Portal & Plan Upgrades
subscriptionRouter.post("/stripe/create-checkout-session", requireBillingAccess, createStripeSession);
subscriptionRouter.get("/stripe/verify-session", requireBillingAccess, verifyStripeSession);
subscriptionRouter.post("/stripe/create-portal-session", requireBillingAccess, createPortalSession);
subscriptionRouter.post("/stripe/change-plan", requireBillingAccess, changeStripePlan);

// Razorpay Fallback Routes (Strictly behind RAZORPAY_ENABLED flag)
subscriptionRouter.post("/create-order", checkRazorpayEnabled, requireBillingAccess, createOrder);
subscriptionRouter.post("/verify-payment", checkRazorpayEnabled, requireBillingAccess, verifyPayment);

// Common Subscription Cancellation
subscriptionRouter.post("/cancel", requireBillingAccess, cancelSubscription);

export default subscriptionRouter;

