    fn run(events: Vec<Event>) -> OrderState {
        events.into_iter().fold(OrderState::Cart, OrderState::apply)
    }

    #[test]
    fn the_happy_path_reaches_delivered() {
        let state = run(vec![Event::Place(3), Event::Ship("  TRK1 ".to_string()), Event::Deliver]);
        assert_eq!(state, OrderState::Delivered);
        assert_eq!(run(vec![Event::Place(2)]), OrderState::Placed { items: 2 });
        assert_eq!(run(vec![Event::Place(2), Event::Ship("TRK9".to_string())]), OrderState::Shipped { tracking: "TRK9".to_string() });
    }

    #[test]
    fn invalid_events_leave_the_state_unchanged() {
        assert_eq!(run(vec![Event::Place(0)]), OrderState::Cart);
        assert_eq!(run(vec![Event::Deliver]), OrderState::Cart);
        assert_eq!(run(vec![Event::Ship("TRK1".to_string())]), OrderState::Cart);
        assert_eq!(run(vec![Event::Place(1), Event::Ship("   ".to_string())]), OrderState::Placed { items: 1 });
        assert_eq!(run(vec![Event::Place(1), Event::Place(5)]), OrderState::Placed { items: 1 });
        assert_eq!(run(vec![Event::Place(1), Event::Deliver]), OrderState::Placed { items: 1 });
        let shipped = run(vec![Event::Place(1), Event::Ship("T".to_string()), Event::Cancel("late".to_string())]);
        assert_eq!(shipped, OrderState::Shipped { tracking: "T".to_string() }, "a shipped order cannot be cancelled");
        let done = run(vec![Event::Place(1), Event::Ship("T".to_string()), Event::Deliver, Event::Place(4)]);
        assert_eq!(done, OrderState::Delivered);
    }

    #[test]
    fn carts_and_placed_orders_can_be_cancelled() {
        assert_eq!(run(vec![Event::Cancel("changed mind".to_string())]), OrderState::Cancelled { reason: "changed mind".to_string() });
        let state = run(vec![Event::Place(2), Event::Cancel("out of stock".to_string()), Event::Place(1)]);
        assert_eq!(state, OrderState::Cancelled { reason: "out of stock".to_string() });
    }

    #[test]
    fn final_states_and_descriptions() {
        let cases = [
            (OrderState::Cart, "cart", false),
            (OrderState::Placed { items: 1 }, "placed (1 item)", false),
            (OrderState::Placed { items: 3 }, "placed (3 items)", false),
            (OrderState::Shipped { tracking: "TRK1".to_string() }, "shipped [TRK1]", false),
            (OrderState::Delivered, "delivered", true),
            (OrderState::Cancelled { reason: "duplicate".to_string() }, "cancelled: duplicate", true),
        ];
        for (state, text, is_final) in cases {
            assert_eq!(state.describe(), text);
            assert_eq!(state.is_final(), is_final, "is_final for {state:?}");
        }
    }

    #[test]
    fn status_codes_are_classified_at_every_boundary() {
        use StatusClass::*;
        let cases = [
            (0, Invalid), (99, Invalid), (100, Informational), (199, Informational), (200, Success), (204, Success),
            (299, Success), (300, Redirect), (399, Redirect), (400, ClientError), (404, ClientError), (499, ClientError),
            (500, ServerError), (599, ServerError), (600, Invalid), (u16::MAX, Invalid),
        ];
        for (code, class) in cases {
            assert_eq!(classify(code), class, "classify({code})");
        }
    }
