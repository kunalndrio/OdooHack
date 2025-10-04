const express = require("express")
const router = express.Router()
const {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getManagers,
} = require("../controllers/userController")
const { protect, authorize } = require("../middleware/auth")

// All routes require authentication and Admin role
router.use(protect)
router.use(authorize("Admin"))

router.route("/").post(createUser).get(getUsers)

router.get("/managers/list", getManagers)

router.route("/:userId").get(getUserById).put(updateUser).delete(deleteUser)

module.exports = router
