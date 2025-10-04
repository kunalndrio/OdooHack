const User = require("../models/User")
const Company = require("../models/Company")
const generateToken = require("../utils/generateToken")
const axios = require("axios")

/**
 * @desc    Register first user (Admin) and create company
 * @route   POST /api/auth/signup
 * @access  Public
 */
exports.signup = async (req, res) => {
  try {
    const { name, email, password, companyName, country } = req.body

    // Check if any company already exists
    const existingCompany = await Company.findOne()
    if (existingCompany) {
      return res.status(400).json({
        message: "Company already exists. Please contact admin for invitation.",
      })
    }

    // Check if user already exists
    const userExists = await User.findOne({ email })
    if (userExists) {
      return res.status(400).json({ message: "User already exists" })
    }

    // Fetch country data to get currency
    let currency = "USD" // Default currency
    if (country) {
      try {
        const response = await axios.get("https://restcountries.com/v3.1/all?fields=name,currencies")
        const countryData = response.data.find((c) => c.name.common === country || c.name.official === country)
        if (countryData && countryData.currencies) {
          const currencyCode = Object.keys(countryData.currencies)[0]
          currency = currencyCode
        }
      } catch (error) {
        console.error("Error fetching country data:", error.message)
        // Continue with default currency
      }
    }

    // Create company
    const company = await Company.create({
      name: companyName,
      defaultCurrency: currency,
    })

    // Create admin user
    const user = await User.create({
      name,
      email,
      password,
      role: "Admin",
      company: company._id,
    })

    // Generate token
    const token = generateToken(user._id)

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: {
        _id: company._id,
        name: company.name,
        defaultCurrency: company.defaultCurrency,
      },
      token,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Check for user
    const user = await User.findOne({ email }).select("+password").populate("company", "name defaultCurrency")

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    // Check password
    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    // Generate token
    const token = generateToken(user._id)

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company,
      manager: user.manager,
      token,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("company", "name defaultCurrency")
      .populate("manager", "name email")

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get list of countries with currencies
 * @route   GET /api/auth/countries
 * @access  Public
 */
exports.getCountries = async (req, res) => {
  try {
    const response = await axios.get("https://restcountries.com/v3.1/all?fields=name,currencies")

    const countries = response.data.map((country) => {
      const currencyCode = country.currencies ? Object.keys(country.currencies)[0] : "USD"
      const currencyName = country.currencies ? country.currencies[currencyCode].name : "US Dollar"

      return {
        name: country.name.common,
        currency: {
          code: currencyCode,
          name: currencyName,
        },
      }
    })

    // Sort alphabetically
    countries.sort((a, b) => a.name.localeCompare(b.name))

    res.json(countries)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Failed to fetch countries" })
  }
}
