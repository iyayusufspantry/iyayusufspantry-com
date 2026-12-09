# Record the final-approval walkthrough

For Zul. Aim for **4-6 minutes**, using your own voice and a real browser recording. Show one sandbox order from checkout to the owner's fulfillment screen. Start with the bag already prepared; she has already seen the homepage, catalog, photo galleries, recipes and other features.

The current client email offers **the PDF only**. This guide is for recording your own replacement video later. The generated slideshow video is not approved for sharing.

## Prepare before pressing Record

- Use two browser windows: a customer window for the order and a signed-in owner window at `https://www.iyayusufspantry.com/owner`. Keep the owner window off-screen until the order is ready. Sign in before recording; never film passwords or verification codes.
- Confirm `/checkout` says **Try a test checkout**, Stripe says **Sandbox/Test**, and the owner dashboard says **Sandbox workspace / Test orders / Sandbox stock**. If any screen is in live mode, stop and correct the environment before making a test payment. Do not change the live launch gates to make this recording.
- Put **one Pantry People Cap** in the customer bag. Note its exact size/variant and current **sandbox** stock in the owner window, so you can verify that one unit is deducted. Use the displayed stock, not the earlier live starting allocation.
- Use the customer name **Demo Customer**, fictional US shipping details and a test email address you control. If recording a real test receipt arriving, that address must already be allowlisted for sandbox order emails. Do not use a random person's address or send the demo to Simbiat unless that send is separately authorized.
- Rehearse once off-camera. A completed test payment saves a test order and consumes sandbox stock. Do not reset live stock. Use a fresh order for the recording and note its reference.
- Check your microphone, close unrelated tabs, turn off notifications and keep the browser around 1440 x 900 at a readable zoom. Keep genuine customer records and private business details out of the frame. Pause between actions instead of talking while pages load; trim the waits afterwards.

## Record these seven short sections

| Time | What you do on screen | What you say in your own words |
| --- | --- | --- |
| 0:00-0:20 | Begin on the prepared bag, not the homepage. | "Hi Simbiat. This is a short final check of placing an order and managing it afterwards. It uses a sandbox payment, so no real money or goods are involved." |
| 0:20-1:00 | Show the cap, selected size, quantity and subtotal. Continue to checkout. Point to the sandbox notice. | "The customer checks the item and total here, then continues to Stripe. This test checkout uses zero shipping and tax. The live shipping and tax settings are separate." |
| 1:00-2:00 | On the actual Stripe **Sandbox/Test** page, enter the demo contact/shipping details and the test card below. Submit once. | "Stripe handles the payment details. I'm using Stripe's test card here, not a real card." |
| 2:00-2:40 | Return to the website. Wait for **Test payment confirmed**. Show the reference and total. | "The website waits for Stripe's payment confirmation before marking the order paid. This reference identifies the same order in the owner dashboard." |
| 2:40-3:20 | Show the matching test receipt in the controlled mailbox, if delivery was prepared. Otherwise show the labeled receipt-template preview. | For actual delivery: "Here is the test receipt for that same reference and total." For a preview: "This is the receipt design preview. It hasn't been sent, so this part shows the layout rather than inbox delivery." |
| 3:20-4:40 | Switch to `/owner`. Open **Test orders**, refresh and find the matching reference. Expand its details; show the item and demo delivery details. Open **Sandbox stock** and show that the cap's on-hand quantity fell by one. Return to the order and click **Mark test order fulfilled**. | "This is where you review a paid order and the delivery information. Stock updates after payment. For a real order, you would pack and dispatch it, then mark it fulfilled. Here I'm marking only our sandbox order." |
| 4:40-5:10 | End on the fulfilled test order. Stop recording. | "Please let me know if you approve this checkout and owner workflow, or send the changes you need. No real purchase is needed for approval. Customer sales will open separately after the food-tax details, active permit status and launch date are confirmed." |

Timing is a guide: trim loading and typing pauses to stay within 4-6 minutes. Do not speed up the confirmation, order reference or stock comparison so much that she cannot follow them.

## Stripe test details

Use these **only on the confirmed Stripe Sandbox/Test page**:

| Field | Value |
| --- | --- |
| Card number | `4242 4242 4242 4242` |
| Expiry | `12/34` |
| CVC | `123` |
| Name | `Demo Customer` |
| Shipping | Fictional US address, including a valid-format ZIP code |
| Email | Your controlled, approved sandbox test recipient |

[Stripe's testing instructions](https://docs.stripe.com/testing) specify sandbox/test keys and test payment details; they prohibit testing live mode with real payment details. The payment is a simulation. It is not a reason to use your or Simbiat's real card.

## Keep these explanations accurate

- **Shipping/tax:** the public sandbox shows $0 shipping and $0 tax. Say that explicitly. The implemented live rule is $6.99 shipping, free from $60 in merchandise, with applicable tax calculated by Stripe. The sandbox recording alone does not verify those live amounts. Do not invent a tax figure to make the demo look complete.
- **Receipts:** sandbox order emails require the sandbox email flag, configured delivery and an allowlisted test address. The public page may say they are not enabled. Check this before recording. A rendered email preview, provider acceptance and actual inbox delivery are different results; describe only what you show.
- **Orders:** match the same reference and total between the website, receipt (if sent) and owner dashboard. If payment is still pending, wait; do not say it succeeded or mark another order fulfilled.
- **Stock:** compare the same sandbox variant before and after one paid test unit. A payment reserves and then consumes stock; fulfillment should not deduct the unit again. Do not manually edit stock just to manufacture the expected result.
- **Privacy:** owner communications can contain real messages even while orders are in sandbox. Stay in the order/stock sections and crop unrelated records. Do not show the tax permit, taxpayer number, environment files, API keys, account settings or mailbox contents unrelated to this demo.

The receipt checks above come from the current implementation in [notifications.ts](../lib/payments/notifications.ts). If a test receipt is not configured, ask for that specific setup before recording or use the honestly labeled preview. This guide does not enable emails or authorize sending them.

## What approval means

Ask her to reply with either **"I approve the checkout and owner order workflow shown"** or a short list of corrections. Separately, retain the questions about snack serving labels/utensils and Tiger Nut Drink's milk-substitute marketing. Workflow approval does not answer those product questions, establish that the permit is active, approve unconfirmed shipping/policy details or automatically authorize launch.

Before sharing, watch your finished recording once with sound. Confirm that all test/demo labels are visible, the same order reference runs through the demonstration, the stock change is real sandbox evidence, and nothing claims a live sale or receipt delivery that did not happen. Export one MP4 with a clear name such as `Iya-Yusufs-Pantry-Final-Approval-Walkthrough.mp4`. Keep the current PDF as the email attachment until your replacement recording is ready and reviewed.
