const express = require("express");

const mongoose = require("mongoose");

const cors = require("cors");

require("dotenv").config();



const app = express();



app.use(cors());

app.use(express.json());



/* =====================================================

   REPAIR PART SCHEMA

===================================================== */



const repairPartSchema = new mongoose.Schema(

  {

    inventoryId: {

      type: mongoose.Schema.Types.ObjectId,

      ref: "Inventory",

      required: true,

    },



    partName: {

      type: String,

      required: true,

    },



    quantity: {

      type: Number,

      required: true,

      min: 1,

    },



    unitPrice: {

      type: Number,

      default: 0,

    },

  },

  { _id: false }

);



/* =====================================================

   REPAIR SCHEMA

===================================================== */



const repairSchema = new mongoose.Schema(

  {

    jobId: {

      type: String,

      required: true,

      unique: true,

    },



    customer: {

      type: String,

      required: true,

    },



    phone: {

      type: String,

      required: true,

    },



    brand: {

      type: String,

      default: "",

    },



    model: {

      type: String,

      default: "",

    },



    serial: {

      type: String,

      default: "",

    },



    fault: {

      type: String,

      required: true,

    },



    diagnosis: {

      type: String,

      default: "",

    },



    status: {

      type: String,

      default: "Received",

    },



    cost: {

      type: Number,

      default: 0,

    },



    date: {

      type: String,

      default: "",

    },



    partsUsed: {

      type: [repairPartSchema],

      default: [],

    },

    aiPrediction: { type: String, default: "" },
    aiConfidence: { type: Number, default: null },
    aiModelVersion: { type: String, default: "" },
    aiDataSource: { type: String, default: "" },
    aiTopPredictions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    aiDiagnosisText: { type: String, default: "" },
    aiRecommendedChecks: { type: [String], default: [] },
    aiRecommendedParts: { type: [mongoose.Schema.Types.Mixed], default: [] },
    aiEstimatedCost: { type: mongoose.Schema.Types.Mixed, default: null },

  },

  {

    timestamps: true,

  }

);



/* =====================================================
   CUSTOMER SCHEMA
===================================================== */
const customerSchema = new mongoose.Schema({
  customerId: { type: String, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, default: "", trim: true, lowercase: true },
  address: { type: String, default: "", trim: true },
}, { timestamps: true });

customerSchema.pre("validate", function(next) {
  if (!this.customerId) this.customerId = "CUS-" + Math.random().toString(36).slice(2, 10).toUpperCase();
  next();
});
const Customer = mongoose.model("Customer", customerSchema);

const Repair = mongoose.model(

  "Repair",

  repairSchema

);



/* =====================================================

   INVENTORY SCHEMA

===================================================== */



const inventorySchema = new mongoose.Schema(

  {

    partName: {

      type: String,

      required: true,

    },



    category: {

      type: String,

      required: true,

    },



    brand: {

      type: String,

      default: "",

    },



    partNumber: {

      type: String,

      default: "",

    },



    quantity: {

      type: Number,

      required: true,

      default: 0,

    },



    reorderLevel: {

      type: Number,

      required: true,

      default: 5,

    },



    unitPrice: {

      type: Number,

      required: true,

      default: 0,

    },



    supplier: {

      type: String,

      default: "",

    },



    location: {

      type: String,

      default: "",

    },

  },

  {

    timestamps: true,

  }

);



const Inventory = mongoose.model(

  "Inventory",

  inventorySchema

);



/* =====================================================

   STOCK HISTORY SCHEMA

===================================================== */



const stockHistorySchema = new mongoose.Schema(

  {

    inventoryId: {

      type: mongoose.Schema.Types.ObjectId,

      ref: "Inventory",

      required: true,

    },



    partName: {

      type: String,

      required: true,

    },



    type: {

      type: String,

      enum: ["STOCK IN", "STOCK OUT"],

      required: true,

    },



    quantity: {

      type: Number,

      required: true,

    },



    previousStock: {

      type: Number,

      required: true,

    },



    newStock: {

      type: Number,

      required: true,

    },



    performedBy: {

      type: String,

      default: "Admin",

    },



    note: {

      type: String,

      default: "",

    },

  },

  {

    timestamps: true,

  }

);



const StockHistory = mongoose.model(

  "StockHistory",

  stockHistorySchema

);



/* =====================================================

   HOME

===================================================== */



app.get("/", (req, res) => {

  res.send("TechCare API is running!");

});



/* =====================================================
   CUSTOMER MANAGEMENT - CRUD + LIVE REPAIR HISTORY
===================================================== */
app.get("/api/customers", async (req, res) => {
  try {
    const [customers, repairs] = await Promise.all([Customer.find().sort({createdAt:-1}), Repair.find()]);
    const activeStatuses = ["Received", "Diagnosing", "Waiting", "Repairing", "Ready"];
    const result = customers.map(customer => {
      const linked = repairs.filter(r =>
        (r.customer || "").trim().toLowerCase() === customer.name.trim().toLowerCase() &&
        (r.phone || "").replace(/\\D/g, "") === customer.phone.replace(/\\D/g, "")
      );
      return { ...customer.toObject(), totalRepairs: linked.length,
        activeRepairs: linked.filter(r => activeStatuses.includes(r.status)).length,
        totalRepairCost: linked.reduce((sum,r) => sum + (Number(r.cost)||0),0),
        repeatCustomer: linked.length > 1 };
    });
    res.json(result);
  } catch(error) { res.status(500).json({message:error.message}); }
});
app.post("/api/customers", async (req,res) => {
  try {
    const name=String(req.body.name||"").trim(), phone=String(req.body.phone||"").trim();
    if(!name || !phone) return res.status(400).json({message:"Customer name and phone are required."});
    const duplicate=await Customer.findOne({phone});
    if(duplicate) return res.status(409).json({message:"A customer with this phone number already exists."});
    const customer=await Customer.create({...req.body,name,phone});
    res.status(201).json(customer);
  } catch(error) { res.status(400).json({message:error.message}); }
});
app.put("/api/customers/:id", async (req,res) => {
  try {
    const name=String(req.body.name||"").trim(), phone=String(req.body.phone||"").trim();
    if(!name || !phone) return res.status(400).json({message:"Customer name and phone are required."});
    const duplicate=await Customer.findOne({_id:{$ne:req.params.id},phone});
    if(duplicate) return res.status(409).json({message:"Another customer already uses this phone number."});
    const customer=await Customer.findByIdAndUpdate(req.params.id,{...req.body,name,phone},{new:true,runValidators:true});
    if(!customer) return res.status(404).json({message:"Customer not found."});
    res.json(customer);
  } catch(error) { res.status(400).json({message:error.message}); }
});
app.get("/api/customers/:id/history", async (req,res) => {
  try {
    const customer=await Customer.findById(req.params.id);
    if(!customer) return res.status(404).json({message:"Customer not found."});
    const repairs=await Repair.find({customer:customer.name,phone:customer.phone}).sort({createdAt:-1});
    const activeStatuses=["Received","Diagnosing","Waiting","Repairing","Ready"];
    res.json({customer,repairs,totalRepairs:repairs.length,
      activeRepairs:repairs.filter(r=>activeStatuses.includes(r.status)).length,
      totalRepairCost:repairs.reduce((sum,r)=>sum+(Number(r.cost)||0),0),
      repeatCustomer:repairs.length>1});
  } catch(error) { res.status(500).json({message:error.message}); }
});
app.delete("/api/customers/:id", async (req,res) => {
  try {
    const customer=await Customer.findByIdAndDelete(req.params.id);
    if(!customer) return res.status(404).json({message:"Customer not found."});
    res.json({message:"Customer deleted. Existing repair records are preserved."});
  } catch(error) { res.status(500).json({message:error.message}); }
});

/* =====================================================

   REPAIR - GET ALL

===================================================== */



app.get("/api/repairs", async (req, res) => {

  try {

    const repairs = await Repair.find().sort({

      createdAt: -1,

    });



    res.json(repairs);

  } catch (error) {

    console.error(error);



    res.status(500).json({

      message: error.message,

    });

  }

});



/* =====================================================

   REPAIR - CREATE

   Automatically deduct parts from inventory

===================================================== */



app.post("/api/repairs", async (req, res) => {

  try {

    const {

      jobId,

      customer,

      phone,

      brand,

      model,

      serial,

      fault,

      diagnosis,

      status,

      cost,

      date,

      partsUsed = [],
      aiPrediction = "",
      aiConfidence = null,
      aiModelVersion = "",
      aiDataSource = "",
      aiTopPredictions = [],
      aiDiagnosisText = "",
      aiRecommendedChecks = [],
      aiRecommendedParts = [],
      aiEstimatedCost = null,

    } = req.body;



    /* -----------------------------------------------

       VALIDATE PARTS

    ------------------------------------------------ */



    for (const part of partsUsed) {

      const inventory =

        await Inventory.findById(

          part.inventoryId

        );



      if (!inventory) {

        return res.status(404).json({

          message:

            `Inventory part not found: ${part.partName}`,

        });

      }



      if (

        !part.quantity ||

        part.quantity <= 0

      ) {

        return res.status(400).json({

          message:

            "Part quantity must be greater than 0.",

        });

      }



      if (

        inventory.quantity <

        part.quantity

      ) {

        return res.status(400).json({

          message:

            `Not enough stock for ${inventory.partName}. Available: ${inventory.quantity}`,

        });

      }

    }



    /* -----------------------------------------------

       CREATE REPAIR

    ------------------------------------------------ */



    const repair =

      new Repair({

        jobId,

        customer,

        phone,

        brand,

        model,

        serial,

        fault,

        diagnosis,

        status,

        cost,

        date,

        partsUsed,
        aiPrediction,
        aiConfidence,
        aiModelVersion,
        aiDataSource,
        aiTopPredictions,
        aiDiagnosisText,
        aiRecommendedChecks,
        aiRecommendedParts,
        aiEstimatedCost,

      });



    const savedRepair =

      await repair.save();



    /* -----------------------------------------------

       DEDUCT INVENTORY

    ------------------------------------------------ */



    for (const part of partsUsed) {

      const inventory =

        await Inventory.findById(

          part.inventoryId

        );



      if (!inventory) {

        continue;

      }



      const previousStock =

        inventory.quantity;



      inventory.quantity =

        inventory.quantity -

        part.quantity;



      await inventory.save();



      /* STOCK HISTORY */



      await StockHistory.create({

        inventoryId:

          inventory._id,



        partName:

          inventory.partName,



        type: "STOCK OUT",



        quantity:

          part.quantity,



        previousStock,



        newStock:

          inventory.quantity,



        performedBy: "Admin",



        note:

          `Used for Repair ${jobId}`,

      });

    }



    res.status(201).json(

      savedRepair

    );

  } catch (error) {

    console.error(

      "Create Repair Error:",

      error

    );



    res.status(400).json({

      message: error.message,

    });

  }

});



/* =====================================================

   REPAIR - UPDATE

===================================================== */



app.put(

  "/api/repairs/:id",

  async (req, res) => {

    try {

      const repair =

        await Repair.findById(

          req.params.id

        );



      if (!repair) {

        return res.status(404).json({

          message:

            "Repair not found",

        });

      }



      /* -----------------------------------------------

         NORMAL UPDATE

         If partsUsed is not included

      ------------------------------------------------ */



      if (

        !Object.prototype.hasOwnProperty.call(

          req.body,

          "partsUsed"

        )

      ) {

        Object.assign(

          repair,

          req.body

        );



        const updatedRepair =

          await repair.save();



        return res.json(

          updatedRepair

        );

      }



      /* -----------------------------------------------

         PARTS ARE BEING UPDATED

      ------------------------------------------------ */



      const newParts =

        req.body.partsUsed || [];



      /* -----------------------------------------------

         VALIDATE NEW PARTS FIRST

      ------------------------------------------------ */



      for (const newPart of newParts) {

        const inventory =

          await Inventory.findById(

            newPart.inventoryId

          );



        if (!inventory) {

          return res.status(404).json({

            message:

              `Inventory part not found: ${newPart.partName}`,

          });

        }



        if (

          !newPart.quantity ||

          newPart.quantity <= 0

        ) {

          return res.status(400).json({

            message:

              "Part quantity must be greater than 0.",

          });

        }

      }



      /* -----------------------------------------------

         RESTORE OLD PARTS

      ------------------------------------------------ */



      for (

        const oldPart of repair.partsUsed

      ) {

        const inventory =

          await Inventory.findById(

            oldPart.inventoryId

          );



        if (inventory) {

          const previousStock =

            inventory.quantity;



          inventory.quantity =

            inventory.quantity +

            oldPart.quantity;



          await inventory.save();



          await StockHistory.create({

            inventoryId:

              inventory._id,



            partName:

              inventory.partName,



            type: "STOCK IN",



            quantity:

              oldPart.quantity,



            previousStock,



            newStock:

              inventory.quantity,



            performedBy:

              "Admin",



            note:

              `Returned because Repair ${repair.jobId} parts were changed`,

          });

        }

      }



      /* -----------------------------------------------

         CHECK STOCK AFTER OLD PARTS ARE RESTORED

      ------------------------------------------------ */



      for (const newPart of newParts) {

        const inventory =

          await Inventory.findById(

            newPart.inventoryId

          );



        if (!inventory) {

          return res.status(404).json({

            message:

              `Inventory part not found: ${newPart.partName}`,

          });

        }



        if (

          inventory.quantity <

          newPart.quantity

        ) {

          return res.status(400).json({

            message:

              `Not enough stock for ${inventory.partName}. Available: ${inventory.quantity}`,

          });

        }

      }



      /* -----------------------------------------------

         DEDUCT NEW PARTS

      ------------------------------------------------ */



      for (

        const newPart of newParts

      ) {

        const inventory =

          await Inventory.findById(

            newPart.inventoryId

          );



        if (!inventory) {

          continue;

        }



        const previousStock =

          inventory.quantity;



        inventory.quantity =

          inventory.quantity -

          newPart.quantity;



        await inventory.save();



        await StockHistory.create({

          inventoryId:

            inventory._id,



          partName:

            inventory.partName,



          type: "STOCK OUT",



          quantity:

            newPart.quantity,



          previousStock,



          newStock:

            inventory.quantity,



          performedBy:

            "Admin",



          note:

            `Used for updated Repair ${repair.jobId}`,

        });

      }



      /* -----------------------------------------------

         UPDATE REPAIR

      ------------------------------------------------ */



      Object.assign(

        repair,

        req.body

      );



      const updatedRepair =

        await repair.save();



      res.json(

        updatedRepair

      );

    } catch (error) {

      console.error(

        "Update Repair Error:",

        error

      );



      res.status(400).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   REPAIR - DELETE

===================================================== */



app.delete(

  "/api/repairs/:id",

  async (req, res) => {

    try {

      const repair =

        await Repair.findById(

          req.params.id

        );



      if (!repair) {

        return res.status(404).json({

          message:

            "Repair not found",

        });

      }



      /* -----------------------------------------------

         RETURN USED PARTS TO INVENTORY

      ------------------------------------------------ */



      for (

        const part of repair.partsUsed

      ) {

        const inventory =

          await Inventory.findById(

            part.inventoryId

          );



        if (inventory) {

          const previousStock =

            inventory.quantity;



          inventory.quantity =

            inventory.quantity +

            part.quantity;



          await inventory.save();



          await StockHistory.create({

            inventoryId:

              inventory._id,



            partName:

              inventory.partName,



            type: "STOCK IN",



            quantity:

              part.quantity,



            previousStock,



            newStock:

              inventory.quantity,



            performedBy:

              "Admin",



            note:

              `Returned because Repair ${repair.jobId} was deleted`,

          });

        }

      }



      await Repair.findByIdAndDelete(

        req.params.id

      );



      res.json({

        message:

          "Repair deleted successfully",

      });

    } catch (error) {

      console.error(

        "Delete Repair Error:",

        error

      );



      res.status(500).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   INVENTORY - GET

===================================================== */



app.get(

  "/api/inventory",

  async (req, res) => {

    try {

      const inventory =

        await Inventory.find().sort({

          createdAt: -1,

        });



      res.json(inventory);

    } catch (error) {

      console.error(error);



      res.status(500).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   INVENTORY - CREATE

===================================================== */



app.post(

  "/api/inventory",

  async (req, res) => {

    try {

      const item =

        new Inventory(

          req.body

        );



      const savedItem =

        await item.save();



      res.status(201).json(

        savedItem

      );

    } catch (error) {

      console.error(error);



      res.status(400).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   INVENTORY - UPDATE

===================================================== */



app.put(

  "/api/inventory/:id",

  async (req, res) => {

    try {

      const updatedItem =

        await Inventory.findByIdAndUpdate(

          req.params.id,

          req.body,

          {

            new: true,

            runValidators: true,

          }

        );



      if (!updatedItem) {

        return res.status(404).json({

          message:

            "Inventory item not found",

        });

      }



      res.json(

        updatedItem

      );

    } catch (error) {

      console.error(error);



      res.status(400).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   INVENTORY - DELETE

===================================================== */



app.delete(

  "/api/inventory/:id",

  async (req, res) => {

    try {

      const deletedItem =

        await Inventory.findByIdAndDelete(

          req.params.id

        );



      if (!deletedItem) {

        return res.status(404).json({

          message:

            "Inventory item not found",

        });

      }



      await StockHistory.deleteMany({

        inventoryId:

          req.params.id,

      });



      res.json({

        message:

          "Inventory item deleted successfully",

      });

    } catch (error) {

      console.error(error);



      res.status(500).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   MANUAL STOCK IN / STOCK OUT

===================================================== */



app.post(

  "/api/inventory/:id/stock",

  async (req, res) => {

    try {

      const {

        type,

        quantity,

        performedBy,

        note,

      } = req.body;



      if (

        type !== "STOCK IN" &&

        type !== "STOCK OUT"

      ) {

        return res.status(400).json({

          message:

            "Invalid stock type.",

        });

      }



      const stockQuantity =

        Number(quantity);



      if (

        !stockQuantity ||

        stockQuantity <= 0

      ) {

        return res.status(400).json({

          message:

            "Quantity must be greater than 0.",

        });

      }



      const item =

        await Inventory.findById(

          req.params.id

        );



      if (!item) {

        return res.status(404).json({

          message:

            "Inventory item not found.",

        });

      }



      const previousStock =

        item.quantity;



      let newStock;



      if (

        type === "STOCK IN"

      ) {

        newStock =

          previousStock +

          stockQuantity;

      } else {

        if (

          stockQuantity >

          previousStock

        ) {

          return res.status(400).json({

            message:

              `Not enough stock. Available: ${previousStock}`,

          });

        }



        newStock =

          previousStock -

          stockQuantity;

      }



      item.quantity =

        newStock;



      await item.save();



      const history =

        await StockHistory.create({

          inventoryId:

            item._id,



          partName:

            item.partName,



          type,



          quantity:

            stockQuantity,



          previousStock,



          newStock,



          performedBy:

            performedBy ||

            "Admin",



          note:

            note || "",

        });



      res.json({

        item,

        history,

      });

    } catch (error) {

      console.error(error);



      res.status(500).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   STOCK HISTORY

===================================================== */



app.get(

  "/api/inventory/:id/history",

  async (req, res) => {

    try {

      const history =

        await StockHistory.find({

          inventoryId:

            req.params.id,

        }).sort({

          createdAt: -1,

        });



      res.json(history);

    } catch (error) {

      console.error(error);



      res.status(500).json({

        message: error.message,

      });

    }

  }

);



/* =====================================================

   🤖 AI / ANALYTICS

===================================================== */



app.get(

  "/api/analytics/overview",

  async (req, res) => {

    try {

      console.log(

        "🤖 AI Analytics request received"

      );



      const repairs =

        await Repair.find();



      /* -----------------------------------------------

         SUMMARY

      ------------------------------------------------ */



      const totalRepairs =

        repairs.length;



      const completedRepairs =

        repairs.filter(

          (repair) =>

            repair.status ===

            "Completed"

        ).length;



      const pendingRepairs =

        repairs.filter(

          (repair) =>

            repair.status !==

              "Completed" &&

            repair.status !==

              "Delivered" &&

            repair.status !==

              "Cancelled"

        ).length;



      const cancelledRepairs =

        repairs.filter(

          (repair) =>

            repair.status ===

            "Cancelled"

        ).length;



      /* -----------------------------------------------

         FAULT ANALYSIS

      ------------------------------------------------ */



      const faultMap = {};



      repairs.forEach(

        (repair) => {

          const fault =

            repair.fault;



          if (

            fault &&

            fault.trim() !== ""

          ) {

            const key =

              fault.trim();



            faultMap[key] =

              (faultMap[key] || 0) +

              1;

          }

        }

      );



      const commonFaults =

        Object.entries(

          faultMap

        )

          .map(

            ([

              fault,

              count,

            ]) => ({

              fault,

              count,

            })

          )

          .sort(

            (a, b) =>

              b.count -

              a.count

          )

          .slice(0, 10);



      /* -----------------------------------------------

         BRAND ANALYSIS

      ------------------------------------------------ */



      const brandMap = {};



      repairs.forEach(

        (repair) => {

          if (

            repair.brand &&

            repair.brand.trim() !== ""

          ) {

            const brand =

              repair.brand.trim();



            brandMap[brand] =

              (brandMap[brand] || 0) +

              1;

          }

        }

      );



      const popularBrands =

        Object.entries(

          brandMap

        )

          .map(

            ([

              brand,

              count,

            ]) => ({

              brand,

              count,

            })

          )

          .sort(

            (a, b) =>

              b.count -

              a.count

          );



      /* -----------------------------------------------

         COST ANALYSIS

      ------------------------------------------------ */



      const costs =

        repairs

          .map(

            (repair) =>

              Number(

                repair.cost

              ) || 0

          )

          .filter(

            (cost) =>

              cost > 0

          );



      const totalRevenue =

        costs.reduce(

          (

            sum,

            cost

          ) =>

            sum + cost,

          0

        );



      const averageRepairCost =

        costs.length > 0

          ? totalRevenue /

            costs.length

          : 0;



      /* -----------------------------------------------

         PART ANALYSIS

      ------------------------------------------------ */



      const partsMap = {};



      repairs.forEach(

        (repair) => {

          if (

            repair.partsUsed &&

            Array.isArray(

              repair.partsUsed

            )

          ) {

            repair.partsUsed.forEach(

              (part) => {

                const partName =

                  part.partName;



                if (

                  partName &&

                  partName.trim() !== ""

                ) {

                  partsMap[

                    partName

                  ] =

                    (partsMap[

                      partName

                    ] || 0) +

                    (Number(

                      part.quantity

                    ) || 0);

                }

              }

            );

          }

        }

      );



      const popularParts =

        Object.entries(

          partsMap

        )

          .map(

            ([

              part,

              quantity,

            ]) => ({

              part,

              quantity,

            })

          )

          .sort(

            (a, b) =>

              b.quantity -

              a.quantity

          )

          .slice(0, 10);



      /* -----------------------------------------------

         STATUS ANALYSIS

      ------------------------------------------------ */



      const statusMap = {};



      repairs.forEach(

        (repair) => {

          const status =

            repair.status ||

            "Unknown";



          statusMap[status] =

            (statusMap[status] || 0) +

            1;

        }

      );



      /* -----------------------------------------------

         RESPONSE

      ------------------------------------------------ */



      res.json({

        success: true,



        summary: {

          totalRepairs,

          completedRepairs,

          pendingRepairs,

          cancelledRepairs,

          totalRevenue,

          averageRepairCost,

        },



        commonFaults,



        popularBrands,



        popularParts,



        statusBreakdown:

          statusMap,

      });

    } catch (error) {

      console.error(

        "Analytics Error:",

        error

      );



      res.status(500).json({

        success: false,

        message:

          "Failed to generate analytics",

        error:

          error.message,

      });

    }

  }

);



/* =====================================================

   🤖 AI DIAGNOSIS

===================================================== */



/* =====================================================
   🤖 AI DIAGNOSIS - ML BACKED
===================================================== */

app.post("/api/ai/diagnose", async (req, res) => {
  try {
    const { brand = "", model = "", fault = "" } = req.body;
    if (!String(fault).trim()) {
      return res.status(400).json({ success: false, message: "Please enter the customer reported fault." });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let mlResponse;
    try {
      mlResponse = await fetch("http://127.0.0.1:8001/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand: String(brand || ""), model_name: String(model || ""), fault: String(fault) }),
        signal: controller.signal,
      });
    } finally { clearTimeout(timeout); }

    let mlResult = {};
    try { mlResult = await mlResponse.json(); } catch { mlResult = {}; }
    if (!mlResponse.ok) {
      return res.status(502).json({ success: false, message: mlResult.detail || mlResult.message || "The ML AI service returned an error." });
    }

    const prediction = String(mlResult.prediction || "General");
    const confidence = Number.isFinite(Number(mlResult.confidence)) ? Number(mlResult.confidence) : 0;
    const topPredictions = Array.isArray(mlResult.topPredictions) ? mlResult.topPredictions : [];
    const category = prediction.toLowerCase();

    let diagnosis = `${prediction} related laptop fault`;
    let checks = ["Perform visual inspection", "Run hardware diagnostics", "Verify the reported symptom"];
    let recommendedParts = [];
    let minCost = 3000;
    let maxCost = 15000;

    if (category.includes("performance")) {
      diagnosis = "Performance issue involving storage, RAM or software resources.";
      checks = ["Check RAM usage and memory health", "Check SSD/HDD health and performance", "Check CPU usage", "Check startup applications", "Scan for malware"];
      recommendedParts = ["SSD", "RAM"]; minCost = 3500; maxCost = 20000;
    } else if (category.includes("display") || category.includes("screen")) {
      diagnosis = "Display or screen related hardware issue.";
      checks = ["Test external monitor", "Check LCD display cable", "Check LCD panel", "Check RAM seating", "Check motherboard display output"];
      recommendedParts = ["LCD Display Cable", "Laptop LCD Panel", "RAM"]; minCost = 5000; maxCost = 25000;
    } else if (category.includes("storage") || category.includes("boot")) {
      diagnosis = "Storage drive or boot related issue.";
      checks = ["Check drive detection", "Check SMART health", "Run storage diagnostics", "Check read/write performance", "Check operating system errors"];
      recommendedParts = ["SSD", "HDD"]; minCost = 7000; maxCost = 30000;
    } else if (category.includes("network") || category.includes("wifi")) {
      diagnosis = "Wi-Fi adapter or network related issue.";
      checks = ["Check Wi-Fi driver", "Check Wi-Fi adapter", "Check antenna connection", "Reset network configuration", "Test external USB Wi-Fi adapter"];
      recommendedParts = ["Wi-Fi Card", "Wi-Fi Antenna"]; minCost = 2500; maxCost = 12000;
    } else if (category.includes("charging") || category.includes("battery")) {
      diagnosis = "Battery or charging system related issue.";
      checks = ["Check charger output voltage", "Check charging port", "Check battery health", "Check battery connector", "Check motherboard charging circuit"];
      recommendedParts = ["Laptop Battery", "DC Charging Jack", "Compatible Charger"]; minCost = 4500; maxCost = 30000;
    } else if (category.includes("cooling") || category.includes("thermal") || category.includes("overheat")) {
      diagnosis = "Cooling system or thermal management issue.";
      checks = ["Check CPU temperature", "Inspect cooling fan", "Clean dust from heatsink", "Check thermal paste", "Check air vents"];
      recommendedParts = ["Cooling Fan", "Thermal Paste", "Heatsink"]; minCost = 2500; maxCost = 15000;
    } else if (category.includes("keyboard") || category.includes("input")) {
      diagnosis = "Keyboard or input hardware related issue.";
      checks = ["Test keyboard keys", "Check keyboard connector", "Inspect keyboard ribbon cable", "Test external keyboard"];
      recommendedParts = ["Laptop Keyboard", "Keyboard Ribbon Cable"]; minCost = 3500; maxCost = 18000;
    } else if (category.includes("power")) {
      diagnosis = "Power supply, battery or motherboard related issue.";
      checks = ["Test charger", "Check DC jack", "Check battery", "Check power rails", "Inspect motherboard"];
      recommendedParts = ["Laptop Charger", "Battery", "DC Jack", "Motherboard"]; minCost = 4000; maxCost = 45000;
    } else if (category.includes("memory") || category.includes("ram")) {
      diagnosis = "RAM or memory related system instability.";
      checks = ["Reseat RAM modules", "Test each RAM module", "Run memory diagnostic", "Check RAM compatibility", "Inspect RAM slots"];
      recommendedParts = ["DDR4 RAM", "DDR5 RAM"]; minCost = 4000; maxCost = 20000;
    }

    if (typeof mlResult.diagnosis === "string" && mlResult.diagnosis.trim()) diagnosis = mlResult.diagnosis;
    if (Array.isArray(mlResult.checks) && mlResult.checks.length) checks = mlResult.checks;
    if (Array.isArray(mlResult.recommendedParts) && mlResult.recommendedParts.length) recommendedParts = mlResult.recommendedParts;
    if (mlResult.estimatedCost && Number.isFinite(Number(mlResult.estimatedCost.min)) && Number.isFinite(Number(mlResult.estimatedCost.max))) {
      minCost = Number(mlResult.estimatedCost.min); maxCost = Number(mlResult.estimatedCost.max);
    }

    res.json({
      success: true, input: { brand, model, fault }, diagnosis, prediction, checks, recommendedParts,
      estimatedCost: { min: minCost, max: maxCost, currency: "LKR" },
      confidence, topPredictions, mlModel: mlResult.modelType || "TF-IDF + Logistic Regression",
      aiType: "ML", modelVersion: mlResult.modelVersion || "V2", dataSource: mlResult.dataSource || "OpenRepairData",
      rawPrediction: mlResult, message: "ML diagnostic prediction completed.",
    });
  } catch (error) {
    console.error("ML AI Diagnosis Error:", error);
    res.status(503).json({ success: false, message: error?.name === "AbortError" ? "ML AI service timed out. Make sure the Python service is running on port 8001." : "ML AI service is unavailable. Make sure the Python service is running on port 8001.", error: error.message });
  }
});


/* =====================================================

   START SERVER

===================================================== */



const PORT =

  process.env.PORT || 5000;



mongoose

  .connect(

    process.env.MONGODB_URI

  )

  .then(() => {

    console.log(

      "MongoDB Connected Successfully!"

    );



    app.listen(

      PORT,

      () => {

        console.log(

          `TechCare Server running on port ${PORT}`

        );

      }

    );

  })

  .catch((error) => {

    console.error(

      "MongoDB Connection Error:",

      error.message

    );

  });