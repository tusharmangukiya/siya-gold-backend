const { Op } = require('sequelize');
const Category = require('../models/Category');

// Admin: Create category (parent category)
exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required and must be at least 2 characters long.'
      });
    }

    // Check if category with same name already exists (as parent category)
    const existingCategory = await Category.findOne({
      where: { name: name.trim(), category_id: null }
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists.'
      });
    }

    const category = await Category.create({ 
      name: name.trim(),
      category_id: null
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: {
        category
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating category.',
      error: error.message
    });
  }
};

// Admin: Create subcategory
exports.createSubcategory = async (req, res) => {
  try {
    const { category_id, name } = req.body;

    if (!category_id || !name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Category ID and name are required. Name must be at least 2 characters long.'
      });
    }

    // Check if parent category exists and is a parent (not a subcategory)
    const parentCategory = await Category.findOne({
      where: { id: category_id, category_id: null }
    });

    if (!parentCategory) {
      return res.status(404).json({
        success: false,
        message: 'Parent category not found or it is a subcategory.'
      });
    }

    // Check if subcategory with same name already exists under this category
    const existingSubcategory = await Category.findOne({
      where: { name: name.trim(), category_id: category_id }
    });

    if (existingSubcategory) {
      return res.status(400).json({
        success: false,
        message: 'Subcategory with this name already exists under this category.'
      });
    }

    const subcategory = await Category.create({
      name: name.trim(),
      category_id: category_id
    });

    // Fetch with parent relation
    const subcategoryWithParent = await Category.findByPk(subcategory.id, {
      include: [{
        model: Category,
        as: 'parent',
        attributes: ['id', 'name']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Subcategory created successfully.',
      data: {
        subcategory: subcategoryWithParent
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating subcategory.',
      error: error.message
    });
  }
};

// Admin: Get all categories (parent categories only)
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { category_id: null },
      include: [{
        model: Category,
        as: 'subcategories',
        attributes: ['id', 'name', 'category_id']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully.',
      data: {
        categories,
        count: categories.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories.',
      error: error.message
    });
  }
};

// Admin: Get all subcategories
exports.getAllSubcategories = async (req, res) => {
  try {
    const subcategories = await Category.findAll({
      where: { category_id: { [Op.ne]: null } },
      include: [{
        model: Category,
        as: 'parent',
        attributes: ['id', 'name']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      message: 'Subcategories retrieved successfully.',
      data: {
        subcategories,
        count: subcategories.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subcategories.',
      error: error.message
    });
  }
};

// Admin: Get category by ID
exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'subcategories',
          attributes: ['id', 'name', 'category_id']
        },
        {
          model: Category,
          as: 'parent',
          attributes: ['id', 'name'],
          required: false
        }
      ]
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Category retrieved successfully.',
      data: {
        category
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching category.',
      error: error.message
    });
  }
};

// Admin: Update category
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category_id } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required and must be at least 2 characters long.'
      });
    }

    const category = await Category.findByPk(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.'
      });
    }

    // If updating to subcategory, verify parent exists
    if (category_id !== undefined) {
      if (category_id === null) {
        // Converting to parent category
        category.category_id = null;
      } else {
        // Converting to subcategory - verify parent exists and is a parent category
        const parentCategory = await Category.findOne({
          where: { id: category_id, category_id: null }
        });

        if (!parentCategory) {
          return res.status(404).json({
            success: false,
            message: 'Parent category not found or it is a subcategory.'
          });
        }

        // Prevent circular reference
        if (parseInt(category_id) === parseInt(id)) {
          return res.status(400).json({
            success: false,
            message: 'Category cannot be its own parent.'
          });
        }

        category.category_id = category_id;
      }
    }

    // Check for duplicate name
    const existingCategory = await Category.findOne({
      where: {
        name: name.trim(),
        category_id: category.category_id,
        id: { [Op.ne]: id }
      }
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: 'Category/Subcategory with this name already exists.'
      });
    }

    category.name = name.trim();
    await category.save();

    // Fetch with relations
    const updatedCategory = await Category.findByPk(category.id, {
      include: [
        {
          model: Category,
          as: 'subcategories',
          attributes: ['id', 'name', 'category_id']
        },
        {
          model: Category,
          as: 'parent',
          attributes: ['id', 'name'],
          required: false
        }
      ]
    });

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      data: {
        category: updatedCategory
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating category.',
      error: error.message
    });
  }
};

// Admin: Delete category
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByPk(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.'
      });
    }

    await category.destroy();

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting category.',
      error: error.message
    });
  }
};

// User: Get all categories (read-only)
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { category_id: null },
      include: [{
        model: Category,
        as: 'subcategories',
        attributes: ['id', 'name', 'category_id']
      }],
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully.',
      data: {
        categories,
        count: categories.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories.',
      error: error.message
    });
  }
};

// User: Get category by ID (read-only)
exports.getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'subcategories',
          attributes: ['id', 'name', 'category_id']
        },
        {
          model: Category,
          as: 'parent',
          attributes: ['id', 'name'],
          required: false
        }
      ]
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Category retrieved successfully.',
      data: {
        category
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching category.',
      error: error.message
    });
  }
};

// User: Get all subcategories (read-only)
exports.getSubcategories = async (req, res) => {
  try {
    const subcategories = await Category.findAll({
      where: { category_id: { [Op.ne]: null } },
      include: [{
        model: Category,
        as: 'parent',
        attributes: ['id', 'name']
      }],
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: 'Subcategories retrieved successfully.',
      data: {
        subcategories,
        count: subcategories.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subcategories.',
      error: error.message
    });
  }
};

// User: Get subcategory by ID (read-only)
exports.getSubcategory = async (req, res) => {
  try {
    const { id } = req.params;

    const subcategory = await Category.findByPk(id, {
      include: [{
        model: Category,
        as: 'parent',
        attributes: ['id', 'name']
      }]
    });

    if (!subcategory) {
      return res.status(404).json({
        success: false,
        message: 'Subcategory not found.'
      });
    }

    if (!subcategory.category_id) {
      return res.status(400).json({
        success: false,
        message: 'This is a category, not a subcategory.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Subcategory retrieved successfully.',
      data: {
        subcategory
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subcategory.',
      error: error.message
    });
  }
};

// User: Get subcategories by category ID
exports.getSubcategoriesByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Verify category exists and is a parent category
    const category = await Category.findOne({
      where: { id: categoryId, category_id: null }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found or it is a subcategory.'
      });
    }

    const subcategories = await Category.findAll({
      where: { category_id: categoryId },
      include: [{
        model: Category,
        as: 'parent',
        attributes: ['id', 'name']
      }],
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      message: 'Subcategories retrieved successfully.',
      data: {
        category: {
          id: category.id,
          name: category.name
        },
        subcategories,
        count: subcategories.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subcategories.',
      error: error.message
    });
  }
};

