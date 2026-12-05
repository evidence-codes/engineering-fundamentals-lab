    #[test]
    fn initial_is_upper_case_or_question_mark() {
        assert_eq!(initial("ada"), 'A');
        assert_eq!(initial("Grace"), 'G');
        assert_eq!(initial(""), '?');
    }

    #[test]
    fn pixel_count_handles_the_full_u8_range() {
        assert_eq!(pixel_count(16, 9), 144);
        assert_eq!(pixel_count(255, 255), 65_025);
        assert_eq!(pixel_count(0, 200), 0);
    }

    #[test]
    fn to_byte_clamps_out_of_range_levels() {
        assert_eq!(to_byte(128), 128);
        assert_eq!(to_byte(300), 255);
        assert_eq!(to_byte(-5), 0);
        assert_eq!(to_byte(255), 255);
    }
