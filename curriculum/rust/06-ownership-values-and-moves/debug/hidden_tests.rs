    fn owned(items: &[&str]) -> Vec<String> {
        items.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn counts_lengths_and_separators() {
        assert_eq!(count_with_separators(owned(&["ab", "c"])), 4);
        assert_eq!(count_with_separators(owned(&["abc"])), 3);
        assert_eq!(count_with_separators(Vec::new()), 0);
    }

    #[test]
    fn takes_the_first_word() {
        assert_eq!(first_word(owned(&["ada", "lin"])), "ada");
        assert_eq!(first_word(Vec::new()), "");
    }

    #[test]
    fn builds_a_report_with_every_line() {
        assert_eq!(build_report(owned(&["one", "two"])), "one\ntwo\n");
        assert_eq!(build_report(Vec::new()), "");
    }

    #[test]
    fn merges_without_losing_items() {
        assert_eq!(merge(owned(&["a", "b"]), owned(&["c"])), owned(&["a", "b", "c"]));
        assert_eq!(merge(Vec::new(), owned(&["x"])), owned(&["x"]));
        assert_eq!(merge(owned(&["x"]), Vec::new()), owned(&["x"]));
    }
