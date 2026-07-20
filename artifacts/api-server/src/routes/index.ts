import { Router, type IRouter } from "express";
import healthRouter from "./health";
import eventsRouter from "./events";
import contactRouter from "./contact";
import subscribeRouter from "./subscribe";
import donateRouter from "./donate";
import statsRouter from "./stats";
import ticketsRouter from "./tickets";
import ticketOrdersRouter from "./ticket-orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use(eventsRouter);
router.use(contactRouter);
router.use(subscribeRouter);
router.use(donateRouter);
router.use(statsRouter);
router.use(ticketsRouter);
router.use(ticketOrdersRouter);

export default router;
