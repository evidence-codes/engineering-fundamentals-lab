    #[test]
    fn returns_the_first_line() {
        assert_eq!(first_line("one\r\ntwo"), "one");
        assert_eq!(first_line("one\ntwo"), "one");
        assert_eq!(first_line("only"), "only");
        assert_eq!(first_line(""), "");
    }

    #[test]
    fn sums_the_second_and_third_values() {
        assert_eq!(sum_second_and_third(&[1, 2, 3, 4]), 5);
        assert_eq!(sum_second_and_third(&[1, 2]), 0);
    }

    #[test]
    fn previews_by_characters() {
        assert_eq!(preview("hello world", 5), "hello…");
        assert_eq!(preview("héllo wörld", 2), "hé…");
        assert_eq!(preview("héllo", 5), "héllo");
        assert_eq!(preview("日本語", 1), "日…");
    }

    #[test]
    fn pages_without_panicking() {
        let values: Vec<i32> = (1..=10).collect();
        assert_eq!(page(&values, 0, 4), &[1, 2, 3, 4]);
        assert_eq!(page(&values, 2, 4), &[9, 10]);
        assert!(page(&values, 3, 4).is_empty());
        assert!(page(&values, 100, 4).is_empty());
    }
