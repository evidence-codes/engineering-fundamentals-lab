    fn owned(items: &[&str]) -> Vec<String> {
        items.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn shouts() {
        assert_eq!(shout("  hello rust "), "HELLO RUST");
        assert_eq!(shout(""), "");
    }

    #[test]
    fn reports_the_first_word_and_total_length() {
        assert_eq!(first_and_total(owned(&["ab", "cde"])), (String::from("ab"), 5));
        assert_eq!(first_and_total(Vec::new()), (String::new(), 0));
    }

    #[test]
    fn finds_the_shortest_trimmed_name() {
        assert_eq!(shortest_trimmed(&owned(&["  grace  ", " ada", "barbara"])), "ada");
        assert_eq!(shortest_trimmed(&owned(&["lin", "bob"])), "lin");
        assert_eq!(shortest_trimmed(&[]), "");
    }
