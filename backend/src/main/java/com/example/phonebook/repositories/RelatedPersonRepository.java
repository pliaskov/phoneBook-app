package com.example.phonebook.repositories;

import com.example.phonebook.models.RelatedPerson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RelatedPersonRepository extends JpaRepository<RelatedPerson, Long> {
    List<RelatedPerson> findByPersonId(Long personId);
}
