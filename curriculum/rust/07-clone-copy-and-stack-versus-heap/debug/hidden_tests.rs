    #[test]
    fn promotes_a_copy_and_keeps_the_original() {
        let label = Label { text: String::from("bug"), priority: 2 };
        let (original, raised) = promote(label);
        assert_eq!(original, Label { text: String::from("bug"), priority: 2 });
        assert_eq!(raised, Label { text: String::from("bug"), priority: 3 });
    }

    #[test]
    fn greets_with_every_prefix() {
        assert_eq!(greet_all(String::from("Ada"), &["Hi", "Hello"]), vec!["Hi, Ada!", "Hello, Ada!"]);
        assert!(greet_all(String::from("Ada"), &[]).is_empty());
    }

    #[test]
    fn adds_the_tag() {
        let tags = vec![String::from("rust")];
        assert_eq!(add_tag(tags, "ownership"), vec!["rust", "ownership"]);
        assert_eq!(add_tag(Vec::new(), "first"), vec!["first"]);
    }

    #[test]
    fn clamps_readings() {
        assert_eq!(clamp_all([5, 12, -3, 40], 10), [5, 10, -3, 10]);
        assert_eq!(clamp_all([1, 2, 3, 4], 100), [1, 2, 3, 4]);
    }
