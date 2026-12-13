Feature: Administrator controls
  Scenario: Administrator views dashboard statistics
    Given the "ADMIN" actor is logged in
    When the actor requests GET "/api/admin/dashboard"
    Then the API response status is 200
    And the response JSON at "$.activeStudents" is "6"

  Scenario: Administrator lists student accounts
    Given the "ADMIN" actor is logged in
    When the actor requests GET "/api/admin/users?role=STUDENT"
    Then the API response status is 200
    And the response JSON is a non-empty list

  Scenario: Administrator publishes results and timetable
    Given the "ADMIN" actor is logged in
    When the actor sends JSON to PUT "/api/admin/settings":
      """
      {
        "registrationOpen": true,
        "examTimetablePublished": true,
        "resultsPublished": true
      }
      """
    Then the API response status is 200
    And the response JSON at "$.resultsPublished" is "true"
