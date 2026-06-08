// --- STEP 1: Store validators in a map ---
// We'll register them via Vee-Validate AND keep our own reference.
const validators = {};

// --- STEP 2: Map field-specific error messages ---
const errorMessages = {
  firstName: "This field is required",
  lastName: "This field is required",
  email: {
    required: "This field is required",
    invalid: "Please enter a valid email address",
  },
  queryType: "Please select a query type",
  message: "This field is required",
  consent: "To submit this form, please consent to being contacted",
};

// --- STEP 3: Define rules ---
function required(value, fieldName) {
  const isEmpty =
    value === undefined ||
    value === null ||
    value === "" ||
    (typeof value === "string" && !value.trim());

  if (isEmpty) {
    // Return the field-specific error message if available
    const msg = errorMessages[fieldName];
    return typeof msg === "string" ? msg : "This field is required";
  }
  return true;
}

function email(value) {
  if (!value || !value.trim()) {
    // For the email field specifically, the "required" message
    return errorMessages.email.required;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return errorMessages.email.invalid;
  }
  return true;
}

// Register with Vee-Validate (demonstrates compatibility)
const { defineRule } = VeeValidate;
defineRule("required", required);
defineRule("email", email);

// Also store in our local map so we can call them directly
validators.required = required;
validators.email = email;

// --- STEP 3: Map field names to rule names ---
const fieldRules = {
  firstName: ["required"],
  lastName: ["required"],
  email: ["required", "email"],
  queryType: ["required"],
  message: ["required"],
  consent: ["required"],
};

// --- STEP 4: Validation runner ---
function runRules(fieldName, value) {
  const ruleNames = fieldRules[fieldName];
  if (!ruleNames) return null;

  for (const ruleName of ruleNames) {
    const validator = validators[ruleName];
    if (!validator) continue;

    // Pass fieldName as second argument so rules can give field-specific messages
    const result = validator(value, fieldName);
    if (result !== true) {
      return result; // returns the error message string
    }
  }
  return null; // all rules passed
}

// --- STEP 5: Create the Vue app ---
const app = Vue.createApp({
  data() {
    return {
      formValues: {
        firstName: "",
        lastName: "",
        email: "",
        queryType: "",
        message: "",
        consent: "", // empty string = unchecked
      },
      errors: {
        firstName: null,
        lastName: null,
        email: null,
        queryType: null,
        message: null,
        consent: null,
      },
      showSuccess: false,
    };
  },

  methods: {
    validateField(fieldName) {
      const value = this.formValues[fieldName];
      const error = runRules(fieldName, value);
      this.errors[fieldName] = error;
      return error === null;
    },

    validateAll() {
      const fieldNames = Object.keys(fieldRules);
      let allValid = true;
      for (const name of fieldNames) {
        if (!this.validateField(name)) {
          allValid = false;
        }
      }
      return allValid;
    },

    submitForm() {
      if (!this.validateAll()) {
        return;
      }

      // Show success toast
      this.showSuccess = true;

      // Auto-hide after 5 seconds
      setTimeout(() => {
        this.showSuccess = false;
      }, 5000);
    },
  },
});

// --- STEP 6: Mount ---
app.mount("#app");
