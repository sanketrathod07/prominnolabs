// Validates email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Middleware for auth login requests
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) errors.push('Email is required');
  else if (!isValidEmail(email)) errors.push('Please provide a valid email address');

  if (!password) errors.push('Password is required');

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

// Middleware for creating a seller profile (Admin access)
const validateCreateSeller = (req, res, next) => {
  const { name, email, password, mobileNo, country, state, skills } = req.body;
  const errors = [];

  if (!name || name.trim() === '') errors.push('Name is required');
  
  if (!email) errors.push('Email is required');
  else if (!isValidEmail(email)) errors.push('Please provide a valid email address');

  if (!password) errors.push('Password is required');
  else if (password.length < 6) errors.push('Password must be at least 6 characters long');

  if (!mobileNo || mobileNo.trim() === '') errors.push('Mobile number is required');
  if (!country || country.trim() === '') errors.push('Country is required');
  if (!state || state.trim() === '') errors.push('State is required');

  // Verify skills array
  let parsedSkills = skills;
  if (typeof skills === 'string') {
    try {
      parsedSkills = JSON.parse(skills);
    } catch (e) {
      errors.push('Skills must be a valid array');
    }
  }

  if (!parsedSkills || !Array.isArray(parsedSkills) || parsedSkills.length === 0) {
    errors.push('Please specify at least one skill');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  // Attach parsed skills array to request body to standardize for database save
  req.body.skills = parsedSkills;
  next();
};

// Middleware for adding a product with brands
const validateAddProduct = (req, res, next) => {
  const { name, description, brands } = req.body;
  const errors = [];

  if (!name || name.trim() === '') errors.push('Product name is required');
  if (!description || description.trim() === '') errors.push('Product description is required');

  let parsedBrands = brands;
  if (typeof brands === 'string') {
    try {
      parsedBrands = JSON.parse(brands);
    } catch (e) {
      errors.push('Brands must be a valid JSON array');
    }
  }

  if (!parsedBrands || !Array.isArray(parsedBrands) || parsedBrands.length === 0) {
    errors.push('At least one brand must be specified for the product');
  } else {
    // Validate each individual brand block
    parsedBrands.forEach((brand, index) => {
      if (!brand.name || brand.name.trim() === '') {
        errors.push(`Brand [${index + 1}] name is required`);
      }
      
      const price = parseFloat(brand.price);
      if (isNaN(price) || price < 0) {
        errors.push(`Brand [${index + 1}] price must be a valid non-negative number`);
      } else {
        brand.price = price; // standardize as float
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  req.body.brands = parsedBrands;
  next();
};

module.exports = {
  validateLogin,
  validateCreateSeller,
  validateAddProduct
};
