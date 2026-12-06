    #[test]
    fn fees_for_every_payment() {
        assert_eq!(fee(Payment::Cash), 0);
        assert_eq!(fee(Payment::Card { international: false }), 30);
        assert_eq!(fee(Payment::Card { international: true }), 150);
        assert_eq!(fee(Payment::Transfer { days: 3 }), 0);
        assert_eq!(fee(Payment::Transfer { days: 1 }), 50);
        assert_eq!(fee(Payment::Voucher(500)), 0);
    }

    #[test]
    fn notices() {
        assert_eq!(notice_text(&Notice::Receipt("Ada".to_string())), "receipt for Ada");
        assert_eq!(notice_text(&Notice::Reminder("Lin".to_string(), 2)), "reminder #2 for Lin");
    }

    #[test]
    fn grades_at_every_boundary() {
        for (score, want) in [(0, "fail"), (49, "fail"), (50, "pass"), (79, "pass"), (80, "merit"), (100, "merit"), (101, "invalid")] {
            assert_eq!(grade(score), want, "grade({score})");
        }
    }
