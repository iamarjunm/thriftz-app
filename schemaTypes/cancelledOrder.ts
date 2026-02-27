import { defineType } from "sanity";

export default defineType({
    name: "cancelledOrder",
    title: "Cancelled Order",
    type: "document",
    fields: [
        {
            name: "originalOrder",
            title: "Original Order",
            type: "reference",
            to: [{ type: "miniStoreOrder" }],
            validation: Rule => Rule.required()
        },
        {
            name: "orderId",
            title: "Order ID",
            type: "string",
            validation: Rule => Rule.required()
        },
        {
            name: "customerPhone",
            title: "Customer Phone Number",
            type: "string",
            description: "Contact number for retrieval purposes"
        },
        {
            name: "isDelivered",
            title: "Has the product been delivered?",
            type: "boolean"
        },
        {
            name: "hasPaid",
            title: "Have you paid already?",
            type: "boolean"
        },
        {
            name: "status",
            title: "Status",
            type: "string",
            options: {
                list: [
                    { title: "Pending Verification", value: "pending_verification" },
                    { title: "Refunded", value: "refunded" },
                    { title: "Rejected", value: "rejected" }
                ]
            },
            initialValue: "pending_verification"
        },
        {
            name: "createdAt",
            title: "Created At",
            type: "datetime",
            initialValue: () => new Date().toISOString(),
            readOnly: true
        }
    ]
});
