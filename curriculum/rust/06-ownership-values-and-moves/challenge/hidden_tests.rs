    fn owned(items: &[&str]) -> Vec<String> {
        items.iter().map(|s| s.to_string()).collect()
    }

    #[test]
    fn appends_lines_in_a_chain() {
        let log = append_line(append_line(String::new(), "start"), "done");
        assert_eq!(log, "start\ndone\n");
        assert_eq!(append_line(String::from("a\n"), ""), "a\n\n");
    }

    #[test]
    fn takes_the_first_item_and_keeps_the_rest_in_order() {
        let (first, rest) = take_first(owned(&["a", "b", "c"]));
        assert_eq!(first, Some(String::from("a")));
        assert_eq!(rest, owned(&["b", "c"]));
        let (first, rest) = take_first(owned(&["only"]));
        assert_eq!(first, Some(String::from("only")));
        assert!(rest.is_empty());
        let (first, rest) = take_first(Vec::new());
        assert_eq!(first, None);
        assert!(rest.is_empty());
    }

    #[test]
    fn partitions_every_name_exactly_once() {
        let (short, long) = partition_by_length(owned(&["ada", "grace", "lin", "barbara", "bob"]), 3);
        assert_eq!(short, owned(&["ada", "lin", "bob"]));
        assert_eq!(long, owned(&["grace", "barbara"]));
        let (short, long) = partition_by_length(owned(&["four"]), 4);
        assert_eq!(short, owned(&["four"]));
        assert!(long.is_empty());
        let (short, long) = partition_by_length(Vec::new(), 2);
        assert!(short.is_empty() && long.is_empty());
    }

    #[test]
    fn returns_the_longer_string_preferring_the_first_on_ties() {
        assert_eq!(longer(String::from("hi"), String::from("hello")), "hello");
        assert_eq!(longer(String::from("hello"), String::from("hi")), "hello");
        assert_eq!(longer(String::from("abc"), String::from("xyz")), "abc");
    }
