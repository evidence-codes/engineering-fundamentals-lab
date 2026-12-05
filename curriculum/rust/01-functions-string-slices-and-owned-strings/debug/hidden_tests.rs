    #[test]
    fn joins_names_with_a_space() {
        assert_eq!(full_name("Ada", "Lovelace"), "Ada Lovelace");
    }

    #[test]
    fn labels_singular_and_plural() {
        assert_eq!(unit_label(1), "item");
        assert_eq!(unit_label(0), "items");
        assert_eq!(unit_label(7), "items");
    }

    #[test]
    fn builds_a_summary() {
        assert_eq!(summary(3, "Ada", "Lovelace"), "3 items for Ada Lovelace");
        assert_eq!(summary(1, "Grace", "Hopper"), "1 item for Grace Hopper");
    }
