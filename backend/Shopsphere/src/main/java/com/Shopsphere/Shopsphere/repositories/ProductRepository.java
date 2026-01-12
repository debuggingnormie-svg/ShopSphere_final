package com.Shopsphere.Shopsphere.repositories;

import com.Shopsphere.Shopsphere.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
}
